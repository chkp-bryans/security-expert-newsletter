FROM nginx:alpine
COPY index.html /usr/share/nginx/html/index.html
COPY styles.css /usr/share/nginx/html/styles.css
COPY script.js /usr/share/nginx/html/script.js
COPY hero.png pqc.png ide-extensions.jpg pac-file.jpg /usr/share/nginx/html/
