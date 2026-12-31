FROM nginx:alpine
COPY index.html archive.html /usr/share/nginx/html/
COPY styles.css /usr/share/nginx/html/styles.css
COPY script.js /usr/share/nginx/html/script.js
COPY hero.png pqc.png ide-extensions.jpg pac-file.jpg checkpoint-logo.png /usr/share/nginx/html/
COPY issues/ /usr/share/nginx/html/issues/
