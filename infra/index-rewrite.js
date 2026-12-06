// Astro builds every page as a folder: /projects/ is really /projects/index.html.
// S3 behind OAC won't do that lookup, so rewrite the path before CloudFront asks S3.
function handler(event) {
  var request = event.request;
  var uri = request.uri;

  if (uri.endsWith('/')) {
    request.uri = uri + 'index.html';
  } else if (!uri.includes('.')) {
    request.uri = uri + '/index.html';
  }

  return request;
}
