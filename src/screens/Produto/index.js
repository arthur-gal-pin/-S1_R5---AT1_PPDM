// Importa a barra de status do Expo
import { StatusBar } from 'expo-status-bar';

// Hooks do React para estado e memorização de funções
import { useState, useCallback } from 'react'; // Removido useEffect para evitar chamadas duplicadas

// Componentes básicos de interface do React Native
import { StyleSheet, Text, View, TouchableOpacity, FlatList, Alert } from 'react-native';

// Hooks de navegação entre telas
import { useNavigation, useFocusEffect } from '@react-navigation/native';

import api from '../../api/api';

export default function ProdutoScreen() {
  const navigation = useNavigation();

  // Estado que armazena a lista de produtos
  const [produtos, setProdutos] = useState([]);

  useFocusEffect(
    useCallback(() => {
      async function load() {
        await loadData(); // Recarrega os dados ao voltar para a tela
      }
      load();
    }, [])
  );

  // Função para carregar todos os produtos do banco
  async function loadData() {
    try {
      const response = await api.get('/produtos/all'); 
      
      setProdutos(response.data.data); 
      console.log(`Azul`, produtos)
    } catch (error) {
      console.log(error);
      Alert.alert('Erro', 'Não foi possível carregar os produtos.');
    }
  }

  function openEdit(item) {
    // Substitua pelo nome exato da sua tela de edição de produtos
    navigation.navigate('ProdutoScreenEditar', item);
  }

  async function deletarProduto(item) {
    // Exibe alerta de confirmação
    Alert.alert('Confirmação', 'Deseja realmente excluir este item?',
      [
        {
          text: 'Cancelar',
          style: 'cancel'
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              // Validação básica do ID
              if (!item?.idProduto || item.idProduto <= 0) {
                Alert.alert('Atencão', 'ID do produto é inválido');
                return
              }

              // Executa exclusão
              await api.delete(`/produtos/${item.idProduto}`);

              // Atualiza lista após exclusão
              await loadData();

            } catch (error) {
              // Tratamento de erro específico de chave estrangeira
              console.log(error);
              if (error?.message?.includes('Cannot delete or update a parent row')) {
                Alert.alert(
                  "Exclusão bloqueada",
                  "Esse produto possui pedidos vinculados."
                );
              } else {
                Alert.alert("Erro", "Não foi possível excluir o produto.");
              }
            }
          }
        }
      ]
    )
  }

  // Renderização da tela
  return (
    <View style={styles.container}>
      <StatusBar style="auto" />

      {/* Cabeçalho da tela */}
      <View style={styles.header}>
        <Text style={styles.titleScreen}>Gestão de produtos</Text>

        <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('ProdutoScreenIncluir')}>
          <Text style={styles.addButtonText}>+ Novo</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de produtos */}
      <FlatList
        data={produtos}
        keyExtractor={(item) => String(item.idProduto)} 
        contentContainerStyle={{ paddingBottom: 20 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            {/* Barra lateral decorativa */}
            <View style={styles.sideBar} />

            <View style={styles.cardInner}>
              <View style={styles.cardContent}>
                <Text style={styles.title}>ID: {item.idProduto}</Text>
                <Text style={styles.title}>Produto: {item.nome}</Text>
                {/* Renderizando o valor com tratamento simples para duas casas decimais */}
                <Text style={styles.title}>Valor R$: {Number(item.valor).toFixed(2)}</Text>
                <Text style={styles.title}>Categoria: {item.NomeCategoria || 'Sem Categoria'}</Text>
              </View>

              {/* Área de ações */}
              <View style={styles.actions}>
                {/* Botão de editar */}
                <TouchableOpacity
                  style={[styles.iconButton, { backgroundColor: '#E3F2FD' }]}
                  onPress={() => openEdit(item)}
                >
                  <Text style={styles.iconText}>✏️ Editar</Text>
                </TouchableOpacity>

                {/* Botão de excluir */}
                <TouchableOpacity
                  style={[styles.iconButton, { backgroundColor: '#FFEBEE' }]}
                  onPress={() => deletarProduto(item)}
                >
                  <Text style={styles.iconText}>🗑️ Excluir</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />
    </View>
  );
}

// Estilos da tela (Mantidos e limpos para melhor encaixe dos botões)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  sideBar: {
    width: 6,
    backgroundColor: "#FF9800",
  },
  cardInner: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 20,
    marginBottom: 10
  },
  titleScreen: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
  },
  addButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  card: {
    flexDirection: 'row',
    width: '95%',
    backgroundColor: "#ffffff",
    borderRadius: 12,
    marginTop: 12,
    marginHorizontal: 10,
    overflow: 'hidden',
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  cardContent: {
    marginBottom: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 2
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 5
  },
  iconButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  iconText: {
    fontWeight: "600",
    fontSize: 12
  }
});