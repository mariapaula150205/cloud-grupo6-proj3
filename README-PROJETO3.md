# CrossFit Tracker — Projeto 3

## Arquitetura
O código original permanece. No Minikube, o gateway tem três réplicas, a API uma e o MySQL uma. O Ingress NGINX recebe HTTP e direciona para o Service frontend. Os Services internos usam DNS Kubernetes, substituindo os IPs fixos das VMs. O MySQL usa um PVC e o schema original.

## Execução no Minikube
Pré-requisitos: Docker, Minikube e kubectl. Execute na raiz do projeto, em um terminal (os comandos são individuais):

```sh
minikube start --driver=docker
minikube addons enable ingress
kubectl rollout status deployment/ingress-nginx-controller -n ingress-nginx --timeout=300s
minikube image build -t crossfit-app-server:local ./app-server
minikube image build -t crossfit-frontend:local ./frontend-gateway
kubectl create configmap crossfit-schema --from-file=database/schema.sql --dry-run=client -o yaml | kubectl apply -f -
kubectl apply -f k8s/01-config.yaml
kubectl apply -f k8s/02-mysql.yaml
kubectl rollout status deployment/mysql --timeout=300s
kubectl apply -f k8s/03-app-server.yaml
kubectl apply -f k8s/04-frontend.yaml
kubectl rollout status deployment/app-server --timeout=180s
kubectl rollout status deployment/frontend --timeout=180s
kubectl apply -f k8s/05-ingress.yaml
kubectl get pods,svc,ingress,pvc
kubectl get endpointslices -l kubernetes.io/service-name=frontend
```

Em outro terminal, encaminhe a porta do Ingress (não a do gateway diretamente):

```sh
kubectl port-forward -n ingress-nginx service/ingress-nginx-controller 3000:80
```

Abra `http://localhost:3000/health` ou rode `curl http://localhost:3000/health` repetidas vezes. O campo `pod` identifica qual réplica respondeu. Para mostrar balanceamento, observe nomes diferentes em várias requisições. Para celular na mesma rede, use `--address 0.0.0.0` no port-forward somente em rede confiável e configure o IP do computador no Expo. Não exponha esta configuração de demonstração à internet. Pare o Vagrant/Compose antes de usar a porta 3000.

O schema inicial é aplicado apenas quando o volume MySQL está vazio. Não apague o PVC se quiser preservar os dados.

## Testes e CI
Node 22 e Docker Compose na raiz. Depois que as três branches forem integradas:

```sh
node --test tests/unit/*.test.js
npm ci --prefix app-server
docker compose up --build --wait --wait-timeout 240
node --test tests/integration/*.test.js
node --test tests/e2e/*.test.js
docker compose down -v
```

O último comando remove o banco de testes do Compose. O CI usa runners hospedados pelo GitHub, com jobs de unitários, integração e E2E separados. Os testes de integração acessam a API diretamente e verificam o banco; E2E entram pelo gateway e verificam fluxos completos do backend. Não são testes de interface do Expo. A implantação Minikube é manual, conforme permitido no enunciado. Os testes também podem ser executados contra o Minikube para E2E, definindo `E2E_BASE_URL` como a URL do Ingress acessível.

As credenciais e o Secret versionados são exclusivamente valores de demonstração, não devem ser usados em produção. Não incluam credenciais pessoais. O addon ingress-nginx é usado para cumprir a especificação acadêmica; avaliem uma solução mantida para produção.
