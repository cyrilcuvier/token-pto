FROM registry.suse.com/suse/nginx@sha256:28a6dcefa94f6a455f8b07a749122cc4ff5e15731a5257161e80b80e90d0cbbe

COPY nginx.conf /etc/nginx/nginx.conf
COPY src/ /srv/www/htdocs/

USER nginx
EXPOSE 8080
