FROM registry.suse.com/suse/nginx:1.27

COPY nginx.conf /etc/nginx/nginx.conf
COPY src/ /srv/www/htdocs/

USER nginx
EXPOSE 8080
