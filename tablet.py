"""Serve the single example app on a private Wi-Fi interface. No file listing or writes."""
import http.server,ipaddress,subprocess,secrets,sys,urllib.parse
from pathlib import Path
def address():
 for name in ['en0','en1','en2']:
  try:
   ip=subprocess.check_output(['/usr/sbin/ipconfig','getifaddr',name],text=True,stderr=subprocess.DEVNULL).strip()
   if any(ipaddress.ip_address(ip) in ipaddress.ip_network(n) for n in ('192.168.0.0/16','10.0.0.0/8','172.16.0.0/12')):return ip
  except (OSError,ValueError,subprocess.CalledProcessError):pass
 raise SystemExit('Özel Wi-Fi adresi bulunamadı. Mac ve iPad aynı güvenilir ağa bağlanmalı.')
class Page(http.server.BaseHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  if urllib.parse.urlsplit(self.path).path!=self.server.route:
   self.send_error(404);return
  data=self.server.html
  self.send_response(200)
  self.send_header('Content-Type','text/html; charset=utf-8')
  self.send_header('Cache-Control','no-store')
  self.send_header('Content-Length',str(len(data)))
  self.send_header('X-Content-Type-Options','nosniff')
  self.send_header('Referrer-Policy','no-referrer')
  self.end_headers();self.wfile.write(data)
def create(addr,port):
 srv=http.server.ThreadingHTTPServer((addr,port),Page)
 srv.html=Path(__file__).with_name('Salincak-Hibrit.html').read_bytes()
 srv.route='/'+secrets.token_urlsafe(9)
 return srv
if __name__=='__main__':
 ip=address()
 with create(ip,8765) as srv:
  print('Yalnızca kurgusal örnekler için. iPad Safari’de bu adresi açın.')
  print('http://'+ip+':8765'+srv.route,flush=True)
  print('Taramayı bitirince Control+C ile kapatın. Kayıtlar tarayıcıya aittir.')
  try:srv.serve_forever()
  except KeyboardInterrupt:pass
