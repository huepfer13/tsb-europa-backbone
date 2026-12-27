# Reproduzierbare Offline-Umgebung für die SUMO-Kalibrierung (Stufe B).
# Nur für lokale Workstation/Homelab-Läufe – nicht Teil von GitHub Pages oder CI-Browsern.
FROM python:3.12-slim

ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgomp1 \
    libgl1 \
    libxerces-c3.2 \
    libproj25 \
    curl \
    ca-certificates \
    osmium-tool \
    && rm -rf /var/lib/apt/lists/*

# Gepinnte Python-/SUMO-Versionen (eclipse-sumo enthält sumo, netconvert, duarouter).
RUN pip install --no-cache-dir \
    eclipse-sumo==1.29.0.1 \
    sumolib==1.29.0 \
    pyyaml==6.0.5

WORKDIR /workspace
ENV SUMO_HOME=/usr/local/lib/python3.12/site-packages/sumo

CMD ["bash"]
