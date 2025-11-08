import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator,
  Alert,
  Platform,
  NativeModules,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { BlockerModule } = NativeModules;
const BLOCKED_APPS_KEY = '@blocked_apps';

// Apps populares para demonstração (vamos implementar busca nativa depois)
const POPULAR_APPS = [
  { packageName: 'com.whatsapp', appName: 'WhatsApp', icon: null },
  { packageName: 'com.instagram.android', appName: 'Instagram', icon: null },
  { packageName: 'com.facebook.katana', appName: 'Facebook', icon: null },
  { packageName: 'com.twitter.android', appName: 'Twitter', icon: null },
  { packageName: 'com.snapchat.android', appName: 'Snapchat', icon: null },
  { packageName: 'com.zhiliaoapp.musically', appName: 'TikTok', icon: null },
  { packageName: 'com.spotify.music', appName: 'Spotify', icon: null },
  { packageName: 'com.netflix.mediaclient', appName: 'Netflix', icon: null },
  { packageName: 'com.google.android.youtube', appName: 'YouTube', icon: null },
  { packageName: 'com.discord', appName: 'Discord', icon: null },
  { packageName: 'com.reddit.frontpage', appName: 'Reddit', icon: null },
  { packageName: 'com.pinterest', appName: 'Pinterest', icon: null },
  { packageName: 'com.linkedin.android', appName: 'LinkedIn', icon: null },
  { packageName: 'com.tumblr', appName: 'Tumblr', icon: null },
  { packageName: 'com.telegram.messenger', appName: 'Telegram', icon: null },
];

export default function AppSelectorScreen({ onBack }) {
  const [apps, setApps] = useState([]);
  const [filteredApps, setFilteredApps] = useState([]);
  const [blockedApps, setBlockedApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadApps();
    loadBlockedApps();
    
    // DEBUG: Verificar se o módulo nativo está disponível
    console.log('BlockerModule disponível?', BlockerModule);
    console.log('Métodos do BlockerModule:', BlockerModule ? Object.keys(BlockerModule) : 'null');
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredApps(apps);
    } else {
      const filtered = apps.filter(app =>
        app.appName.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredApps(filtered);
    }
  }, [searchQuery, apps]);

  const loadApps = async () => {
    try {
      // Por enquanto, usar lista de apps populares
      // Depois vamos implementar busca nativa real
      setApps(POPULAR_APPS);
      setFilteredApps(POPULAR_APPS);
    } catch (error) {
      console.error('Erro ao carregar apps:', error);
      Alert.alert('Erro', 'Não foi possível carregar os aplicativos.');
    } finally {
      setLoading(false);
    }
  };

  const loadBlockedApps = async () => {
    try {
      const stored = await AsyncStorage.getItem(BLOCKED_APPS_KEY);
      if (stored) {
        setBlockedApps(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Erro ao carregar apps bloqueados:', error);
    }
  };

  const saveBlockedApps = async (newBlockedApps) => {
    try {
      // Salva no AsyncStorage (React Native)
      await AsyncStorage.setItem(BLOCKED_APPS_KEY, JSON.stringify(newBlockedApps));
      console.log('✅ Apps salvos no AsyncStorage:', newBlockedApps);
      console.log('🔑 Chave usada:', BLOCKED_APPS_KEY);
      console.log('📦 Valor salvo:', JSON.stringify(newBlockedApps));
      
      // Verifica se salvou mesmo
      const verificacao = await AsyncStorage.getItem(BLOCKED_APPS_KEY);
      console.log('✔️ Verificação - valor lido:', verificacao);
      
      // Salva também nas SharedPreferences nativas (Java)
      if (BlockerModule) {
        await BlockerModule.setBlockedApps(JSON.stringify(newBlockedApps));
        console.log('Apps bloqueados salvos no módulo nativo:', newBlockedApps);
      } else {
        console.log('⚠️ BlockerModule não disponível, usando apenas AsyncStorage');
      }
    } catch (error) {
      console.error('❌ Erro ao salvar apps bloqueados:', error);
    }
  };

  const toggleBlockApp = (packageName) => {
    let newBlockedApps;
    
    if (blockedApps.includes(packageName)) {
      // Remove da lista
      newBlockedApps = blockedApps.filter(pkg => pkg !== packageName);
    } else {
      // Adiciona na lista
      newBlockedApps = [...blockedApps, packageName];
    }
    
    setBlockedApps(newBlockedApps);
    saveBlockedApps(newBlockedApps);
  };

  const renderApp = ({ item }) => {
    const isBlocked = blockedApps.includes(item.packageName);

    return (
      <TouchableOpacity
        style={[styles.appItem, isBlocked && styles.appItemBlocked]}
        onPress={() => toggleBlockApp(item.packageName)}
        activeOpacity={0.7}
      >
        <View style={styles.appInfo}>
          <View style={styles.appIconPlaceholder}>
            <Text style={styles.appIconText}>
              {item.appName.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.appDetails}>
            <Text style={styles.appName} numberOfLines={1}>
              {item.appName}
            </Text>
            <Text style={styles.packageName} numberOfLines={1}>
              {item.packageName}
            </Text>
          </View>
        </View>
        
        <View style={[styles.checkbox, isBlocked && styles.checkboxChecked]}>
          {isBlocked && <Text style={styles.checkmark}>✓</Text>}
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Carregando aplicativos...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Selecionar Apps</Text>
        <View style={styles.placeholder} />
      </View>

      {/* Info */}
      <View style={styles.infoCard}>
        <Text style={styles.infoText}>
          Toque nos apps que você quer bloquear
        </Text>
        <Text style={styles.blockedCount}>
          {blockedApps.length} {blockedApps.length === 1 ? 'app bloqueado' : 'apps bloqueados'}
        </Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar aplicativo..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#999"
        />
      </View>

      {/* Lista de Apps */}
      <FlatList
        data={filteredApps}
        keyExtractor={(item) => item.packageName}
        renderItem={renderApp}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={true}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Nenhum aplicativo encontrado</Text>
          </View>
        }
      />

      {/* Footer com botão salvar */}
      {blockedApps.length > 0 && (
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.saveButton}
            onPress={() => {
              Alert.alert(
                'Sucesso! 🎉',
                `${blockedApps.length} ${blockedApps.length === 1 ? 'app está' : 'apps estão'} bloqueados.\n\nQuando você tentar abrir esses apps, uma tela de bloqueio aparecerá.`,
                [{ text: 'OK', onPress: onBack }]
              );
            }}
          >
            <Text style={styles.saveButtonText}>
              Confirmar Bloqueio ({blockedApps.length})
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingTop: 50,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 5,
  },
  backButtonText: {
    fontSize: 16,
    color: '#007AFF',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  placeholder: {
    width: 60,
  },
  infoCard: {
    backgroundColor: '#fff',
    margin: 15,
    padding: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  blockedCount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF3B30',
  },
  searchContainer: {
    paddingHorizontal: 15,
    marginBottom: 10,
  },
  searchInput: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  listContent: {
    paddingHorizontal: 15,
    paddingBottom: 100,
  },
  appItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    padding: 12,
    marginVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  appItemBlocked: {
    borderColor: '#FF3B30',
    backgroundColor: '#FFF5F5',
  },
  appInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  appIconPlaceholder: {
    width: 45,
    height: 45,
    borderRadius: 10,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  appIconText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  appDetails: {
    flex: 1,
  },
  appName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 3,
  },
  packageName: {
    fontSize: 12,
    color: '#999',
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  checkboxChecked: {
    backgroundColor: '#FF3B30',
    borderColor: '#FF3B30',
  },
  checkmark: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  saveButton: {
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});