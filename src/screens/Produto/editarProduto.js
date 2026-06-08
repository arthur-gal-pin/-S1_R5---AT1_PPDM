import { StatusBar } from 'expo-status-bar';

// Hooks de navegação entre telas
import { useNavigation, useRoute } from '@react-navigation/native';

// Hooks de estado e ciclo de vida
import { useState, useEffect } from 'react';

import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert } from 'react-native';

// Componente de seleção (dropdown)
import { Picker } from '@react-native-picker/picker';

// Sua instância do Axios
import api from '../../api/api';

export default function ProdutoScreenEditar() {
    const route = useRoute();

    const navigation = useNavigation();

    // Estados do formulário
    const [nomeProduto, setNomeProduto] = useState('');
    const [valorProduto, setValorProduto] = useState('');
    const [categorias, setCategorias] = useState([]);
    const [idCategoria, setIdCategoria] = useState(null);
    const [IdProduto, setIdProduto] = useState(null);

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

        if (route.params) {
            setIdCategoria(route.params.idCategoria); // recebe ID
            setIdProduto(route.params.idProduto);
            setNomeProduto(route.params.nome);
            setValorProduto(route.params.valor)
            console.log(route.params);
        }
    }, [route.params]);

    // Função responsável por salvar o produto
    async function salvar() {
        // Validação do nome
        if (!nomeProduto || nomeProduto.trim().length < 3) {
            Alert.alert('Atenção', 'Informe corretamente o nome do produto (mínimo 3 caracteres)');
            return;
        }

        // Validação da categoria
        if (!idCategoria) {
            Alert.alert('Atenção', 'Selecione uma categoria');
            return;
        }

        // Validação do valor
        if (!valorProduto || Number(valorProduto) <= 0) {
            Alert.alert('Atenção', 'Informe um valor válido e maior que zero');
            return;
        }

        try {

            const result = await api.put(`/produtos/${IdProduto}`, {
                nomeProduto: String(nomeProduto),
                idCategoria: idCategoria,
                valor: String(valorProduto)
            });

            console.log(result);
            Alert.alert('Sucesso', 'Produto editado com sucesso!');
            navigation.goBack();
        } catch (error) {
            console.log(error);
            Alert.alert('Erro', 'Não foi possível salvar o produto no servidor.');
        }
    }

    return (
        <View style={styles.container}>
            <Text style={styles.titulo}>Editar Produto</Text>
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
                    selectedValue={idCategoria}
                    onValueChange={(itemValue) => setIdCategoria(itemValue)}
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