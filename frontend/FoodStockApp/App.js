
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
  StatusBar
} from "react-native";

// IMPORTANTE:
// Troque pelo IP do computador que está rodando a API.
// Exemplo: http://192.168.1.100:3000/api
const API_URL = "http://192.168.1.100:3000/api";

export default function App() {
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);

  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [validade, setValidade] = useState("");

  // Buscar produtos na API
  async function carregarProdutos() {
    try {
      const resposta = await fetch(`${API_URL}/produtos`);

      if (!resposta.ok) {
        throw new Error("Erro ao buscar produtos");
      }

      const dados = await resposta.json();
      setProdutos(dados);
    } catch (error) {
      Alert.alert(
        "Erro",
        "Não foi possível conectar com a API."
      );
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarProdutos();
  }, []);

  // Cadastrar produto
  async function cadastrarProduto() {
    if (!nome.trim() || !categoria.trim() ||
        !quantidade.trim() || !validade.trim()) {
      Alert.alert("Atenção", "Preencha todos os campos.");
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(validade) ||
        !Number.isInteger(Number(quantidade)) ||
        Number(quantidade) < 1) {
      Alert.alert(
        "Atenção",
        "Confira a quantidade e a data (AAAA-MM-DD)."
      );
      return;
    }

    try {
      const resposta = await fetch(`${API_URL}/produtos`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          nome,
          categoria,
          quantidade: Number(quantidade),
          validade
        })
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.erro || "Erro ao cadastrar");
      }

      Alert.alert("Sucesso", "Produto cadastrado!");

      setNome("");
      setCategoria("");
      setQuantidade("");
      setValidade("");

      carregarProdutos();

    } catch (error) {
      Alert.alert("Erro", error.message);
    }
  }

  // Excluir produto
  async function excluirProduto(id) {
    try {
      const resposta = await fetch(
        `${API_URL}/produtos/${id}`,
        { method: "DELETE" }
      );

      if (!resposta.ok) {
        throw new Error("Não foi possível excluir.");
      }

      carregarProdutos();

    } catch (error) {
      Alert.alert("Erro", error.message);
    }
  }

  // Verificar validade
  function verificarValidade(data) {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const vencimento = new Date(data + "T00:00:00");
    const diferenca = Math.ceil(
      (vencimento - hoje) / (1000 * 60 * 60 * 24)
    );

    if (diferenca < 0) return "Vencido";
    if (diferenca <= 7) return "Próximo do vencimento";

    return "Dentro da validade";
  }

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
            Validade: {item.validade.split("-").reverse().join("/")}
          </Text>

          <Text style={[
            styles.status,
            status === "Vencido" ? styles.vencido :
            status === "Próximo do vencimento" ? styles.alerta :
            styles.ok
          ]}>
            {status}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.botaoExcluir}
          onPress={() =>
            Alert.alert(
              "Excluir produto",
              `Deseja excluir ${item.nome}?`,
              [
                { text: "Cancelar", style: "cancel" },
                {
                  text: "Excluir",
                  style: "destructive",
                  onPress: () => excluirProduto(item.id)
                }
              ]
            )
          }
        >
          <Text style={styles.textoExcluir}>Excluir</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.header}>
        <Text style={styles.logo}>FoodStock</Text>
        <Text style={styles.subtitulo}>
          Controle seus alimentos de forma inteligente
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
            <Text style={styles.titulo}>
              Cadastrar produto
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
              onPress={cadastrarProduto}
            >
              <Text style={styles.textoBotao}>
                + Adicionar produto
              </Text>
            </TouchableOpacity>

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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F7F4",
    paddingHorizontal: 18,
    paddingTop: 45
  },
  header: {
    backgroundColor: "#187A4B",
    padding: 22,
    borderRadius: 15,
    marginBottom: 20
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
    marginBottom: 20
  },
  textoBotao: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16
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
  botaoExcluir: {
    backgroundColor: "#FCE8E8",
    padding: 10,
    borderRadius: 8,
    marginLeft: 8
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
