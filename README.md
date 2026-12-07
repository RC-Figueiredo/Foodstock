# Foodstock
Prova de DDM

# Comandos essenciais

```
npm install express pg cors dotenv bcryptjs jsonwebtoken
```

# Função do Back-end

O back-end é responsável por fazer a comunicação entre o aplicativo (front-end) e o banco de dados PostgreSQL.

Quando o usuário realiza uma ação no aplicativo, como cadastrar uma conta, fazer login ou adicionar
 um produto, o front-end envia uma requisição para a API. O back-end recebe essa requisição, processa as 
 informações e realiza as operações necessárias no banco de dados.

No cadastro, a API utiliza o bcryptjs para gerar um hash da senha do usuário antes de armazená-la no banco. 
No login, verifica se a senha informada corresponde ao hash salvo e utiliza o JWT para gerar um token de autenticação.

Além disso, o back-end controla as operações dos produtos, permitindo cadastrar, listar, atualizar e excluir. Cada usuário consegue acessar e gerenciar somente os próprios produtos, por meio da identificação do usuário autenticado.

O arquivo server.js inicializa o servidor e registra as rotas da API, enquanto o database.js configura a conexão 
com o PostgreSQL por meio da biblioteca pg