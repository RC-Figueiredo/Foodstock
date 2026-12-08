
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  ActivityIndicator,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";

const API_URL = "http://192.168.1.100:3000/api";

export default function App() {
  // AUTENTICAÇÃO
  const [token, setToken] = useState(null);
  const [usuario, setUsuario] = useState(null);
  const [restaurando, setRestaurando] = useState(true);
  const [telaCadastro, setTelaCadastro] = useState(false);
  const [carregandoAuth, setCarregandoAuth] = useState(false);

  const [nomeUsuario, setNomeUsuario] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  // PRODUTOS
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(false);

  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [validade, setValidade] = useState("");

  const [produtoEditando, setProdutoEditando] = useState(null);
  const [salvandoProduto, setSalvandoProduto] = useState(false);

  // REQUISIÇÃO PADRÃO DA API
  async function requisicao(endpoint, opcoes = {}) {
    const resposta = await fetch(`${API_URL}${endpoint}`, {
      ...opcoes,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...opcoes.headers
      }
    });

    const dados = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
      throw new Error(
        dados.erro || dados.mensagem || "Erro na comunicação com a API."
      );
    }

    return dados;
  }

  // RESTAURAR SESSÃO
  useEffect(() => {
    async function restaurarSessao() {
      try {
        const tokenSalvo = await AsyncStorage.getItem("token");
        const usuarioSalvo = await AsyncStorage.getItem("usuario");

        if (tokenSalvo) {
          setToken(tokenSalvo);

          if (usuarioSalvo) {
            setUsuario(JSON.parse(usuarioSalvo));
          }
        }
      } catch (error) {
        console.log("Erro ao restaurar sessão:", error);
      } finally {
        setRestaurando(false);
      }
    }

    restaurarSessao();
  }, []);

  // CARREGAR PRODUTOS QUANDO AUTENTICAR
  useEffect(() => {
    if (token) {
      carregarProdutos();
    }
  }, [token]);

  // CADASTRO DE USUÁRIO
  async function cadastrarUsuario() {
    if (!nomeUsuario.trim() || !email.trim() || !senha.trim()) {
      Alert.alert("Atenção", "Preencha todos os campos.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert("Atenção", "Digite um e-mail válido.");
      return;
    }

    if (senha.length < 6) {
      Alert.alert("Atenção", "A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    try {
      setCarregandoAuth(true);

      await requisicao("/usuarios/cadastro", {
        method: "POST",
        body: JSON.stringify({
          nome: nomeUsuario.trim(),
          email: email.trim().toLowerCase(),
          senha
        })
      });

      Alert.alert("Sucesso", "Conta criada! Agora faça seu login.");

      setTelaCadastro(false);
      setNomeUsuario("");
      setSenha("");

    } catch (error) {
      Alert.alert("Erro no cadastro", error.message);
    } finally {
      setCarregandoAuth(false);
    }
  }

  // LOGIN
  async function fazerLogin() {
    if (!email.trim() || !senha.trim()) {
      Alert.alert("Atenção", "Informe seu e-mail e senha.");
      return;
    }

    try {
      setCarregandoAuth(true);

      const dados = await requisicao("/usuarios/login", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          senha
        })
      });

      if (!dados.token) {
        throw new Error("A API não retornou um token de autenticação.");
      }

      const usuarioLogado = dados.usuario || dados.user || null;

      await AsyncStorage.setItem("token", dados.token);

      if (usuarioLogado) {
        await AsyncStorage.setItem(
          "usuario",
          JSON.stringify(usuarioLogado)
        );
      }

      setUsuario(usuarioLogado);
      setToken(dados.token);
      setSenha("");

    } catch (error) {
      Alert.alert("Erro no login", error.message);
    } finally {
      setCarregandoAuth(false);
    }
  }

  // LOGOUT
  async function fazerLogout() {
    Alert.alert(
      "Sair da conta",
      "Deseja realmente sair do FoodStock?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sair",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.removeItem("token");
            await AsyncStorage.removeItem("usuario");

            setToken(null);
            setUsuario(null);
            setProdutos([]);
            limparFormulario();
            setEmail("");
            setSenha("");
          }
        }
      ]
    );
  }

  // LISTAR PRODUTOS
  async function carregarProdutos() {
    try {
      setCarregando(true);

      const dados = await requisicao("/produtos");

      setProdutos(Array.isArray(dados) ? dados : dados.produtos || []);

    } catch (error) {
      Alert.alert("Erro", error.message);
    } finally {
      setCarregando(false);
    }
  }

  // LIMPAR FORMULÁRIO
  function limparFormulario() {
    setNome("");
    setCategoria("");
    setQuantidade("");
    setValidade("");
    setProdutoEditando(null);
  }

  // VALIDAR FORMULÁRIO DE PRODUTO
  function validarProduto() {
    if (
      !nome.trim() ||
      !categoria.trim() ||
      !quantidade.trim() ||
      !validade.trim()
    ) {
      Alert.alert("Atenção", "Preencha todos os campos.");
      return false;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(validade)) {
      Alert.alert("Atenção", "Use o formato AAAA-MM-DD para a validade.");
      return false;
    }

    const dataValidade = new Date(validade + "T00:00:00");

    if (
      Number.isNaN(dataValidade.getTime()) ||
      dataValidade.toISOString().slice(0, 10) !== validade
    ) {
      Alert.alert("Atenção", "Informe uma data válida.");
      return false;
    }

    if (
      !Number.isInteger(Number(quantidade)) ||
      Number(quantidade) < 0
    ) {
      Alert.alert("Atenção", "A quantidade deve ser um número inteiro igual ou maior que zero.");
      return false;
    }

    return true;
  }

  // CADASTRAR OU EDITAR PRODUTO
  async function salvarProduto() {
    if (!validarProduto()) return;

    const produto = {
      nome: nome.trim(),
      categoria: categoria.trim(),
      quantidade: Number(quantidade),
      validade
    };

    try {
      setSalvandoProduto(true);

      if (produtoEditando) {
        await requisicao(`/produtos/${produtoEditando.id}`, {
          method: "PUT",
          body: JSON.stringify(produto)
        });

        Alert.alert("Sucesso", "Produto atualizado!");
      } else {
        await requisicao("/produtos", {
          method: "POST",
          body: JSON.stringify(produto)
        });

        Alert.alert("Sucesso", "Produto cadastrado!");
      }

      limparFormulario();
      await carregarProdutos();

    } catch (error) {
      Alert.alert("Erro", error.message);
    } finally {
      setSalvandoProduto(false);
    }
  }

  // PREPARAR EDIÇÃO
  function editarProduto(item) {
    setProdutoEditando(item);
    setNome(item.nome || "");
    setCategoria(item.categoria || "");
    setQuantidade(String(item.quantidade ?? ""));
    setValidade(String(item.validade).slice(0, 10));
  }

  // EXCLUIR PRODUTO
  async function excluirProduto(id) {
    try {
      await requisicao(`/produtos/${id}`, {
        method: "DELETE"
      });

      if (produtoEditando?.id === id) {
        limparFormulario();
      }

      Alert.alert("Sucesso", "Produto excluído!");
      await carregarProdutos();

    } catch (error) {
      Alert.alert("Erro", error.message);
    }
  }

  function confirmarExclusao(item) {
    Alert.alert(
      "Excluir produto",
      `Deseja realmente excluir ${item.nome}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => excluirProduto(item.id)
        }
      ]
    );
  }

  // VERIFICAR VALIDADE
  function verificarValidade(data) {
    if (!data) return "Data não informada";

    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const vencimento = new Date(String(data).slice(0, 10) + "T00:00:00");

    if (Number.isNaN(vencimento.getTime())) {
      return "Data inválida";
    }

    const diferenca = Math.ceil(
      (vencimento - hoje) / (1000 * 60 * 60 * 24)
    );

    if (diferenca < 0) return "Vencido";
    if (diferenca <= 7) return "Próximo do vencimento";

    return "Dentro da validade";
  }

  function formatarData(data) {
    if (!data) return "Não informada";

    const partes = String(data).slice(0, 10).split("-");

    if (partes.length !== 3) return data;

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }

  // COMPONENTE DO PRODUTO
  function renderProduto({ item }) {
    const status = verificarValidade(item.validade);

    return (
      <View style={styles.card}>
        <View style={{ flex: 1 }}>
          <Text style={styles.produtoNome}>{item.nome}</Text>

          <Text style={styles.info}>
            Categoria: {item.categoria}
          </Text>

          <Text style={styles.info}>
            Quantidade: {item.quantidade}
          </Text>

          <Text style={styles.info}>
            Validade: {formatarData(item.validade)}
          </Text>

          <Text
            style={[
              styles.status,
              status === "Vencido"
                ? styles.vencido
                : status === "Próximo do vencimento"
                ? styles.alerta
                : styles.ok
            ]}
          >
            {status}
          </Text>
        </View>

        <View style={styles.acoes}>
          <TouchableOpacity
            style={styles.botaoEditar}
            onPress={() => editarProduto(item)}
          >
            <Text style={styles.textoEditar}>Editar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoExcluir}
            onPress={() => confirmarExclusao(item)}
          >
            <Text style={styles.textoExcluir}>Excluir</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // TELA DE LOGIN E CADASTRO
  if (restaurando) {
    return (
      <View style={styles.centralizado}>
        <ActivityIndicator size="large" color="#187A4B" />
        <Text style={styles.info}>Carregando FoodStock...</Text>
      </View>
    );
  }

  if (!token) {
    return (
      <KeyboardAvoidingView
        style={styles.containerAuth}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <StatusBar barStyle="light-content" />

        <ScrollView contentContainerStyle={styles.authConteudo}>
          <View style={styles.authHeader}>
            <Text style={styles.logoAuth}>FoodStock</Text>
            <Text style={styles.subtituloAuth}>
              Controle seus alimentos de forma inteligente
            </Text>
          </View>

          <View style={styles.authCard}>
            <Text style={styles.tituloAuth}>
              {telaCadastro ? "Criar conta" : "Bem-vindo de volta!"}
            </Text>

            <Text style={styles.descricaoAuth}>
              {telaCadastro
                ? "Preencha seus dados para começar."
                : "Entre na sua conta para acessar seu estoque."}
            </Text>

            {telaCadastro && (
              <TextInput
                style={styles.input}
                placeholder="Nome completo"
                value={nomeUsuario}
                onChangeText={setNomeUsuario}
              />
            )}

            <TextInput
              style={styles.input}
              placeholder="E-mail"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <TextInput
              style={styles.input}
              placeholder="Senha"
              value={senha}
              onChangeText={setSenha}
              secureTextEntry
            />

            <TouchableOpacity
              style={styles.botaoAdicionar}
              onPress={telaCadastro ? cadastrarUsuario : fazerLogin}
              disabled={carregandoAuth}
            >
              {carregandoAuth ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.textoBotao}>
                  {telaCadastro ? "Cadastrar" : "Entrar"}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setTelaCadastro(!telaCadastro)}
            >
              <Text style={styles.linkAuth}>
                {telaCadastro
                  ? "Já possui uma conta? Faça login"
                  : "Não possui uma conta? Cadastre-se"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  // TELA PRINCIPAL DO APLICATIVO
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <View style={styles.headerLinha}>
          <View>
            <Text style={styles.logo}>FoodStock</Text>
            <Text style={styles.subtitulo}>
              Controle inteligente de alimentos
            </Text>
          </View>

          <TouchableOpacity
            style={styles.botaoSair}
            onPress={fazerLogout}
          >
            <Text style={styles.textoSair}>Sair</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.boasVindas}>
          Olá{usuario?.nome ? `, ${usuario.nome}` : ""}!
        </Text>
      </View>

      <FlatList
        data={produtos}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderProduto}
        refreshing={carregando}
        onRefresh={carregarProdutos}
        ListHeaderComponent={
          <View>
            <View style={styles.resumo}>
              <View style={styles.resumoItem}>
                <Text style={styles.resumoNumero}>{produtos.length}</Text>
                <Text style={styles.resumoTexto}>Produtos</Text>
              </View>

              <View style={styles.resumoItem}>
                <Text style={styles.resumoNumero}>
                  {produtos.reduce(
                    (total, item) => total + Number(item.quantidade || 0),
                    0
                  )}
                </Text>
                <Text style={styles.resumoTexto}>Unidades</Text>
              </View>

              <View style={styles.resumoItem}>
                <Text style={styles.resumoNumero}>
                  {produtos.filter(
                    (item) => verificarValidade(item.validade) === "Próximo do vencimento"
                  ).length}
                </Text>
                <Text style={styles.resumoTexto}>Vencendo</Text>
              </View>
            </View>

            <View style={styles.formulario}>
              <Text style={styles.titulo}>
                {produtoEditando ? "Editar produto" : "Cadastrar produto"}
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Nome do alimento"
                value={nome}
                onChangeText={setNome}
              />

              <TextInput
                style={styles.input}
                placeholder="Categoria"
                value={categoria}
                onChangeText={setCategoria}
              />

              <TextInput
                style={styles.input}
                placeholder="Quantidade"
                keyboardType="numeric"
                value={quantidade}
                onChangeText={setQuantidade}
              />

              <TextInput
                style={styles.input}
                placeholder="Validade (AAAA-MM-DD)"
                value={validade}
                onChangeText={setValidade}
              />

              <TouchableOpacity
                style={styles.botaoAdicionar}
                onPress={salvarProduto}
                disabled={salvandoProduto}
              >
                {salvandoProduto ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.textoBotao}>
                    {produtoEditando
                      ? "Salvar alterações"
                      : "+ Adicionar produto"}
                  </Text>
                )}
              </TouchableOpacity>

              {produtoEditando && (
                <TouchableOpacity
                  style={styles.botaoCancelar}
                  onPress={limparFormulario}
                >
                  <Text style={styles.textoCancelar}>
                    Cancelar edição
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            <Text style={styles.titulo}>
              Meus produtos ({produtos.length})
            </Text>
          </View>
        }
        ListEmptyComponent={
          carregando ? (
            <ActivityIndicator size="large" color="#269B62" />
          ) : (
            <Text style={styles.vazio}>
              Nenhum produto cadastrado.
            </Text>
          )
        }
        contentContainerStyle={{ paddingBottom: 30 }}
      />
    </View>
  );
}

// ESTILIZAÇÃO
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F7F4",
    paddingHorizontal: 18,
    paddingTop: 45
  },

  containerAuth: {
    flex: 1,
    backgroundColor: "#F3F7F4"
  },

  centralizado: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F3F7F4"
  },

  authConteudo: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 22
  },

  authHeader: {
    backgroundColor: "#187A4B",
    padding: 28,
    borderRadius: 15,
    marginBottom: 20
  },

  logoAuth: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#FFFFFF"
  },

  subtituloAuth: {
    color: "#E2F5E9",
    marginTop: 7
  },

  authCard: {
    backgroundColor: "#FFFFFF",
    padding: 22,
    borderRadius: 15,
    elevation: 3
  },

  tituloAuth: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#20382B",
    marginBottom: 8
  },

  descricaoAuth: {
    color: "#68766D",
    marginBottom: 20
  },

  linkAuth: {
    color: "#187A4B",
    textAlign: "center",
    marginTop: 20,
    fontWeight: "bold"
  },

  header: {
    backgroundColor: "#187A4B",
    padding: 22,
    borderRadius: 15,
    marginBottom: 15
  },

  headerLinha: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },

  logo: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#FFFFFF"
  },

  subtitulo: {
    color: "#E2F5E9",
    marginTop: 5
  },

  boasVindas: {
    color: "#FFFFFF",
    fontSize: 17,
    marginTop: 15,
    fontWeight: "600"
  },

  botaoSair: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8
  },

  textoSair: {
    color: "#187A4B",
    fontWeight: "bold"
  },

  resumo: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 18,
    justifyContent: "space-around",
    elevation: 2
  },

  resumoItem: {
    alignItems: "center"
  },

  resumoNumero: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#187A4B"
  },

  resumoTexto: {
    fontSize: 12,
    color: "#68766D",
    marginTop: 4
  },

  formulario: {
    backgroundColor: "#E8F2EB",
    padding: 15,
    borderRadius: 12,
    marginBottom: 15
  },

  titulo: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#20382B",
    marginBottom: 13,
    marginTop: 10
  },

  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE8DF",
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
    fontSize: 15
  },

  botaoAdicionar: {
    backgroundColor: "#187A4B",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10
  },

  textoBotao: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16
  },

  botaoCancelar: {
    backgroundColor: "#DCE8DF",
    padding: 13,
    borderRadius: 10,
    alignItems: "center"
  },

  textoCancelar: {
    color: "#20382B",
    fontWeight: "bold"
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    elevation: 2
  },

  produtoNome: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#20382B",
    marginBottom: 5
  },

  info: {
    color: "#68766D",
    marginTop: 3
  },

  status: {
    fontWeight: "bold",
    marginTop: 8
  },

  vencido: {
    color: "#D32F2F"
  },

  alerta: {
    color: "#E58A00"
  },

  ok: {
    color: "#21834D"
  },

  acoes: {
    marginLeft: 8,
    gap: 8
  },

  botaoEditar: {
    backgroundColor: "#E3F0E7",
    padding: 10,
    borderRadius: 8,
    alignItems: "center"
  },

  textoEditar: {
    color: "#187A4B",
    fontWeight: "bold"
  },

  botaoExcluir: {
    backgroundColor: "#FCE8E8",
    padding: 10,
    borderRadius: 8,
    alignItems: "center"
  },

  textoExcluir: {
    color: "#C62828",
    fontWeight: "bold"
  },

  vazio: {
    textAlign: "center",
    color: "#68766D",
    marginTop: 20
  }
});
