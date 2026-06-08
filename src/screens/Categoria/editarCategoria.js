import { StatusBar } from 'expo-status-bar';
// Hook para navegação entre telas
import { useNavigation, useRoute } from '@react-navigation/native';
// Hooks de estado e ciclo de vida
import { useState, useEffect } from 'react';
// Componentes básicos do React Native
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert } from 'react-native';
import api from '../../api/api';

export default function CategoriaScreenEditar() {
  // Hook para acessar os parâmetros recebidos pela navegação
  const route = useRoute();

  // Hook para controlar navegação
  const navigation = useNavigation();

  // Estados inicializados vazios (evita problemas de uncontrolled components)
  const [nomeCategoria, setNomeCategoria] = useState('');
  const [descricaoCategoria, setDescricaoCategoria] = useState('');
  const [idCategoria, setIdCategoria] = useState(null);

  useEffect(() => {
    // Quando a tela recebe parâmetros, preenche os estados
    if (route.params) {
      console.log(route.params);
      setIdCategoria(route.params.IdCategoria); // recebe ID
      setNomeCategoria(route.params.NomeCategoria || ''); // recebe nome
      setDescricaoCategoria(route.params.DescricaoCategoria || ''); 
    }
  }, [route.params]); // executa sempre que os parâmetros mudarem

  // Função para salvar (editar) a categoria
  async function salvar() {
    // Validação do nome
    if (!nomeCategoria || nomeCategoria.trim().length < 3) {
      Alert.alert('Atenção', 'Informe corretamente o nome da categoria (mínimo 3 caracteres)');
      return;
    }

    // Validação do ID
    if (!idCategoria || idCategoria <= 0) {
      Alert.alert('Atenção', 'Verifique o ID da categoria');
      return;
    }

    try {
      const result = await api.put(
        '/categorias',
        {
          nome: String(nomeCategoria).trim(),
          descricao: descricaoCategoria ? String(descricaoCategoria).trim() : ''
        },
        {
          params: {
            id: idCategoria
          }
        }
      );

      console.log(result);
      Alert.alert('Sucesso', 'Categoria atualizada com sucesso!');
      
      // Volta para a tela anterior após salvar
      navigation.goBack();
      
    } catch (error) {
      console.log(error);
      Alert.alert('Erro', 'Não foi possível salvar as alterações da categoria.');
    }
  }

  return (
    <View style={styles.container}>
      {/* Título da tela */}
      <Text style={styles.titulo}>Editar Categoria</Text>

      {/* Barra de status do sistema */}
      <StatusBar style="auto" />

      {/* Input do ID desativado */}
      <TextInput
        value={idCategoria ? String(idCategoria) : ''}
        editable={false} 
        style={[styles.input, styles.disabledInput]}
      />

      {/* Input do nome da categoria */}
      <TextInput
        placeholder="Digite o nome da categoria"
        value={nomeCategoria}
        onChangeText={setNomeCategoria}
        style={styles.input}
      />

      {/* Input da descrição */}
      <TextInput
        placeholder='Digite a descrição da categoria (opcional)'
        value={descricaoCategoria}
        onChangeText={setDescricaoCategoria}
        style={styles.input}
      />

      {/* Área dos botões */}
      <View style={styles.actions}>
        {/* Botão cancelar */}
        <TouchableOpacity
          style={[styles.button, styles.cancelButton]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelText}>Cancelar</Text>
        </TouchableOpacity>

        {/* Botão salvar */}
        <TouchableOpacity
          style={[styles.button, styles.saveButton]}
          onPress={salvar}
        >
          <Text style={{ color: "#fff", fontWeight: '600' }}>Salvar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Estilos da tela
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingTop: 20
  },
  titulo: {
    marginTop: 25,
    marginBottom: 25,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333'
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    width: '95%',
    backgroundColor: '#fff'
  },
  // Estilo visual acinzentado para o campo de ID desativado
  disabledInput: {
    backgroundColor: '#f5f5f5',
    borderColor: '#eee',
    color: '#888'
  },
  actions: {
    flexDirection: "row", 
    justifyContent: "flex-end", 
    width: '95%',
    marginTop: 10
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginLeft: 12,
    minWidth: 100,
    alignItems: 'center'
  },
  cancelButton: {
    backgroundColor: "#eee", 
  },
  cancelText: {
    color: '#333',
    fontWeight: '600'
  },
  saveButton: {
    backgroundColor: "#4CAF50", 
  },
});