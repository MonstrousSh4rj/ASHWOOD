/* tiny static server: node tools/serve.js [port] */
var http = require('http'), fs = require('fs'), path = require('path');
var root = path.join(__dirname, '..');
var port = +process.argv[2] || 8123;
var types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg' };
http.createServer(function (req, res) {
  var rel = decodeURIComponent(req.url.split('?')[0]);
  if (rel === '/') rel = '/index.html';
  var file = path.join(root, rel);
  if (file.indexOf(root) !== 0) { res.statusCode = 403; return res.end('no'); }
  fs.readFile(file, function (err, data) {
    if (err) { res.statusCode = 404; return res.end('404'); }
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    res.end(data);
  });
}).listen(port, '127.0.0.1', function () {
  console.log('serving ' + root + ' on http://127.0.0.1:' + port);
});
