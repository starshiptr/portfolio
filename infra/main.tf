terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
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
