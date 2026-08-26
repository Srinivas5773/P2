import http.server
import socketserver
import os

PORT = int(os.environ.get("PORT", 8000))
Handler = http.server.SimpleHTTPRequestHandler

def start_server():
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        print(f"Math Drop App Server running on port {PORT}")
        httpd.serve_forever()

if __name__ == "__main__":
    start_server()
