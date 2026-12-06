terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5.0"
    }
  }

  backend "s3" {
    bucket       = "isaac-tfstate-785257318966"
    key          = "portfolio/terraform.tfstate"
    region       = "ap-south-1"
    profile      = "isaac"
    use_lockfile = true
  }
}

provider "aws" {
  region  = "ap-south-1"
  profile = "isaac"
}

# CloudFront only reads certificates from us-east-1, so the cert gets its own provider
provider "aws" {
  alias   = "us_east_1"
  region  = "us-east-1"
  profile = "isaac"
}

provider "cloudflare" {} # reads CLOUDFLARE_API_TOKEN from the environment

locals {
  domain  = "isaaclouis.dev"
  zone_id = "d247e47812142b9812b65b5374129289" # Cloudflare zone ID (not a secret)
}

resource "aws_s3_bucket" "site" {
  bucket = "isaaclouis-dev-site-785257318966"
}

resource "aws_s3_bucket_public_access_block" "site" {
  bucket                  = aws_s3_bucket.site.id
  block_public_acls       = true
  ignore_public_acls      = true
  block_public_policy     = true
  restrict_public_buckets = true
}

# How CloudFront signs its requests to the private bucket
resource "aws_cloudfront_origin_access_control" "site" {
  name                              = "isaaclouis-dev-site"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

# Runs on every request at the edge: /projects/ -> /projects/index.html
resource "aws_cloudfront_function" "index_rewrite" {
  name    = "isaaclouis-dev-index-rewrite"
  runtime = "cloudfront-js-2.0"
  publish = true
  code    = file("${path.module}/index-rewrite.js")
}

# Read AWS's built-in "cache static files well" policy (creates nothing)
data "aws_cloudfront_cache_policy" "optimized" {
  name = "Managed-CachingOptimized"
}

# HTTPS certificate for the domain, proven via a DNS record in Cloudflare
resource "aws_acm_certificate" "site" {
  provider          = aws.us_east_1
  domain_name       = local.domain
  validation_method = "DNS"

  lifecycle {
    create_before_destroy = true
  }
}

resource "cloudflare_dns_record" "cert_validation" {
  for_each = {
    for o in aws_acm_certificate.site.domain_validation_options : o.domain_name => o
  }

  zone_id = local.zone_id
  name    = trimsuffix(each.value.resource_record_name, ".")
  type    = each.value.resource_record_type
  content = trimsuffix(each.value.resource_record_value, ".")
  ttl     = 1
  proxied = false
}

# Creates nothing: waits until ACM has issued the cert
resource "aws_acm_certificate_validation" "site" {
  provider                = aws.us_east_1
  certificate_arn         = aws_acm_certificate.site.arn
  validation_record_fqdns = [for o in aws_acm_certificate.site.domain_validation_options : o.resource_record_name]
  depends_on              = [cloudflare_dns_record.cert_validation]
}

resource "aws_cloudfront_distribution" "site" {
  enabled             = true
  aliases             = [local.domain]
  default_root_object = "index.html"
  price_class         = "PriceClass_200" # edge locations incl. India; _100 skips India

  origin {
    origin_id                = "s3-site"
    domain_name              = aws_s3_bucket.site.bucket_regional_domain_name
    origin_access_control_id = aws_cloudfront_origin_access_control.site.id
  }

  default_cache_behavior {
    target_origin_id       = "s3-site"
    viewer_protocol_policy = "redirect-to-https"
    allowed_methods        = ["GET", "HEAD"]
    cached_methods         = ["GET", "HEAD"]
    cache_policy_id        = data.aws_cloudfront_cache_policy.optimized.id
    compress               = true

    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.index_rewrite.arn
    }
  }

  # S3 answers 403 for a missing file (it won't confirm what doesn't exist); show the 404 page
  custom_error_response {
    error_code            = 403
    response_code         = 404
    response_page_path    = "/404.html"
    error_caching_min_ttl = 60
  }

  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  viewer_certificate {
    acm_certificate_arn      = aws_acm_certificate_validation.site.certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }
}

# The bucket's side: only THIS distribution may read objects
data "aws_iam_policy_document" "site" {
  statement {
    actions   = ["s3:GetObject"]
    resources = ["${aws_s3_bucket.site.arn}/*"]

    principals {
      type        = "Service"
      identifiers = ["cloudfront.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "AWS:SourceArn"
      values   = [aws_cloudfront_distribution.site.arn]
    }
  }
}

resource "aws_s3_bucket_policy" "site" {
  bucket = aws_s3_bucket.site.id
  policy = data.aws_iam_policy_document.site.json
}

# isaaclouis.dev -> CloudFront. Grey cloud: CloudFront is already the CDN.
resource "cloudflare_dns_record" "apex" {
  zone_id = local.zone_id
  name    = local.domain
  type    = "CNAME"
  content = aws_cloudfront_distribution.site.domain_name
  ttl     = 1
  proxied = false
}

output "cloudfront_domain" {
  value = aws_cloudfront_distribution.site.domain_name
}

# --- Deploys from GitHub Actions, no stored keys (OIDC) ---

# Lets AWS trust tokens issued by GitHub Actions
resource "aws_iam_openid_connect_provider" "github" {
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
}

# Who may use the role: only this repo, only the main branch
data "aws_iam_policy_document" "deploy_trust" {
  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [aws_iam_openid_connect_provider.github.arn]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      # GitHub's immutable subject: owner@user-id/repo@repo-id. A renamed or re-created repo can't match.
      values = ["repo:starshiptr@63731289/portfolio@1485537130:ref:refs/heads/main"]
    }
  }
}

resource "aws_iam_role" "deploy" {
  name               = "portfolio-github-deploy"
  assume_role_policy = data.aws_iam_policy_document.deploy_trust.json
}

# What the role may do: upload to the site bucket and clear the CloudFront cache. Nothing else.
data "aws_iam_policy_document" "deploy" {
  statement {
    actions   = ["s3:ListBucket"]
    resources = [aws_s3_bucket.site.arn]
  }

  statement {
    actions   = ["s3:PutObject", "s3:DeleteObject"]
    resources = ["${aws_s3_bucket.site.arn}/*"]
  }

  statement {
    actions   = ["cloudfront:CreateInvalidation"]
    resources = [aws_cloudfront_distribution.site.arn]
  }
}

resource "aws_iam_role_policy" "deploy" {
  name   = "deploy-site"
  role   = aws_iam_role.deploy.id
  policy = data.aws_iam_policy_document.deploy.json
}

output "deploy_role_arn" {
  value = aws_iam_role.deploy.arn
}

output "site_bucket" {
  value = aws_s3_bucket.site.bucket
}

output "distribution_id" {
  value = aws_cloudfront_distribution.site.id
}
