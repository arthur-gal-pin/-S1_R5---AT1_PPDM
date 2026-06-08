import { StatusBar } from 'expo-status-bar';
import * as ImagePicker from 'expo-image-picker';

// Hooks de navegação entre telas
import { useNavigation } from '@react-navigation/native';

// Hooks de estado e ciclo de vida
import { useState, useEffect } from 'react';

import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, Button, Image } from 'react-native';

// Componente de seleção (dropdown)
import { Picker } from '@react-native-picker/picker';

// Sua instância do Axios
import api from '../../api/api';

export default function ProdutoScreenIncluir() {
  const navigation = useNavigation();

  // Estados do formulário
  const [nomeProduto, setNomeProduto] = useState('');
  const [valorProduto, setValorProduto] = useState('');
  const [categorias, setCategorias] = useState([]);
  const [categoriaId, setCategoriaId] = useState(null);

  const [imagemUri, setImagemUri] = useState(null);

  // Executa ao montar a tela
  useEffect(() => {
    async function carregarCategorias() {
      try {
        const response = await api.get('/categorias/all');

        const listaCategorias = response.data.data || response.data || [];
        setCategorias(listaCategorias);
      } catch (error) {
        console.log(error);
        Alert.alert('Erro', 'Não foi possível carregar as categorias.');
      }
    }
    carregarCategorias();
  }, []);

  const pickImage = async () => {
    // Solicita permissão para acessar a galeria
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Desculpe, precisamos da permissão para acessar a galeria!');
      return;
    }

    // Abre o seletor de imagens
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      // Salva a URI da imagem localmente no estado
      setImagemUri(result.assets[0].uri);
    }
  };

  // Função responsável por salvar o produto
  async function salvar() {
    // Validação do nome
    if (!nomeProduto || nomeProduto.trim().length < 3) {
      Alert.alert('Atenção', 'Informe corretamente o nome do produto (mínimo 3 caracteres)');
      return;
    }

    // Validação da categoria
    if (!categoriaId) {
      Alert.alert('Atenção', 'Selecione uma categoria');
      return;
    }

    // Validação do valor
    if (!valorProduto || Number(valorProduto) <= 0) {
      Alert.alert('Atenção', 'Informe um valor válido e maior que zero');
      return;
    }

    try {
      const formData = new FormData();

      formData.append('nomeProduto', nomeProduto.trim());
      formData.append('idCategoria', String(categoriaId));
      formData.append('valor', String(valorProduto));

      if (imagemUri) {
        const filename = imagemUri.split('/').pop();

        const match = /\.(\w+)$/.exec(filename || '');
        const type = match ? `image/${match[1]}` : `image/jpeg`;

        formData.append('image', {
          uri: imagemUri,
          name: filename || 'photo.jpg',
          type: type,
        });
      }

      const result = await api.post('/produtos', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log(result);

      console.log(result);
      Alert.alert('Sucesso', 'Produto cadastrado com sucesso!');
      navigation.goBack();
    } catch (error) {
      console.log(error);
      Alert.alert('Erro', 'Não foi possível salvar o produto no servidor.');
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Incluir Produto</Text>
      <StatusBar style="auto" />

      {/* Campo para nome do produto */}
      <TextInput
        placeholder="Digite o nome do produto"
        value={nomeProduto}
        onChangeText={setNomeProduto}
        style={styles.input}
      />

      {/* Campo para valor do produto */}
      <TextInput
        placeholder="Digite valor do produto (Ex: 10.50)"
        value={valorProduto}
        style={styles.input}
        keyboardType="numeric"
        onChangeText={(text) => {
          const cleaned = text.replace(/[^0-9.]/g, '');
          const parts = cleaned.split('.');
          if (parts.length > 2) return;
          setValorProduto(cleaned);
        }}
      />

      {/* Container do seletor de categoria */}
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={categoriaId}
          onValueChange={(itemValue) => setCategoriaId(itemValue)}
          style={styles.picker}
        >
          <Picker.Item label='Selecione uma categoria' value={null} /> {/* Feito para escolher as categorias existentes com seu verdadeiro nome*/}

          {categorias.map((cat) => (
            <Picker.Item
              key={String(cat.idCategoria || cat.IdCategoria)}
              label={cat.nome || cat.NomeCategoria}
              value={cat.idCategoria || cat.IdCategoria}
            />
          ))}
        </Picker>
      </View>

      {/* Seção de Seleção de Imagem */}
      <View style={styles.imageContainer}>
        <Button title="Selecionar Imagem da Galeria" onPress={pickImage} color="#FF9800" />
        {imagemUri && <Image source={{ uri: imagemUri }} style={styles.imagePreview} />}
      </View>

      {/* Área de botões */}
      <View style={styles.rowButtons}>
        <TouchableOpacity
          style={[styles.button, styles.cancelButton]}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.textButton}>Cancelar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.saveButton]}
          onPress={salvar}
        >
          <Text style={[styles.textButton, { color: '#fff', fontWeight: 'bold' }]}>Salvar</Text>
        </TouchableOpacity>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingTop: 10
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
    height: 50
  },
  pickerContainer: {
    width: '95%',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    marginBottom: 16,
    backgroundColor: '#fff',
    overflow: 'hidden'
  },
  picker: {
    width: '100%',
    height: 50,
  },
  imageContainer: {
    width: '95%',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 5
  },
  imagePreview: {
    width: 150,
    height: 112,
    borderRadius: 8,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#ddd'
  },
  rowButtons: {
    flexDirection: 'row',
    width: '95%',
    justifyContent: 'space-between',
    marginTop: 10
  },
  button: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 5
  },
  cancelButton: {
    backgroundColor: "#eee",
  },
  saveButton: {
    backgroundColor: "#4CAF50",
  },
  textButton: {
    fontSize: 16,
    color: '#333'
  }
});