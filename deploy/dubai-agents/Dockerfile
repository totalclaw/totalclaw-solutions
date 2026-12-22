# 在仓库根目录构建：docker build -f deploy/dubai-agents/Dockerfile -t dubai-agents .
FROM node:22-slim
WORKDIR /app
COPY package.json ./
COPY tools/agent-serve.mjs tools/
COPY solutions/workbench-taitu-learning solutions/workbench-taitu-learning
COPY solutions/workbench-taitu-ceo solutions/workbench-taitu-ceo
COPY solutions/workbench-taitu-service solutions/workbench-taitu-service
RUN mkdir /data && chown node /data
USER node
ENV HOST=0.0.0.0 PORT=8300 DATA_DIR=/data TRUST_PROXY=1 COOKIE_SECURE=1
EXPOSE 8300
HEALTHCHECK CMD node -e "fetch('http://127.0.0.1:8300/healthz').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "tools/agent-serve.mjs"]
