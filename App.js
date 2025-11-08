import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Button, Alert, Platform, Linking, AppState, DeviceEventEmitter } from 'react-native';
import * as IntentLauncher from 'expo-intent-launcher';
import AppSelectorScreen from './AppSelectorScreen';
import BlockScreen from './BlockScreen';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('permissions'); // 'permissions' ou 'appSelector'

  // Monitora quando o app volta ao foco (usuário voltou das configurações)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        // Usuário voltou pro app
        console.log('App voltou ao foco');
      }
    });

    return () => {
      subscription?.remove();
    };
  }, []);

  // Função 1: Pedir permissão de SOBREPOSIÇÃO (SYSTEM_ALERT_WINDOW)
  const requestOverlayPermission = () => {
    if (Platform.OS !== 'android') return;

    Alert.alert(
      "Permissão Necessária",
      "Para o app funcionar corretamente, ative a permissão de 'Mostrar sobre outros apps'. Vamos te levar até a tela de configurações.\n\nApós ativar, volte para este app.",
      [
        { text: "Cancelar" },
        {
          text: "OK",
          onPress: async () => {
            try {
              const pkg = 'com.ezezz.TCCBlocker';
              
              await IntentLauncher.startActivityAsync(
                'android.settings.action.MANAGE_OVERLAY_PERMISSION',
                {
                  data: `package:${pkg}`,
                }
              );
            } catch (err) {
              console.error("Erro ao abrir configurações:", err);
              
              // Fallback: abre configurações gerais
              try {
                await Linking.openSettings();
              } catch (err2) {
                Alert.alert(
                  "Instruções Manuais",
                  "Por favor, ative manualmente:\n\nConfigurações → Aplicativos → TCCBlocker → Mostrar sobre outros apps"
                );
              }
            }
          }
        }
      ]
    );
  };

  // Função 2: Pedir permissão de ACESSO DE USO (USAGE_STATS_MANAGER)
  const requestUsageStatsPermission = () => {
    if (Platform.OS !== 'android') return;

    Alert.alert(
      "Permissão Necessária",
      "Para bloquear apps, precisamos que você ative o 'Acesso a dados de uso'. Vamos te levar para a tela de configurações. Por favor, encontre o 'TCCBlocker' na lista e ative a permissão.\n\nApós ativar, volte para este app.",
      [
        { text: "Cancelar" },
        {
          text: "OK",
          onPress: () => {
            try {
              IntentLauncher.startActivityAsync(
                IntentLauncher.ActivityAction.USAGE_ACCESS_SETTINGS
              );
            } catch (err) {
              Alert.alert("Erro", "Não foi possível abrir as configurações. Tente manualmente em Configurações > Segurança > Acesso a dados de uso.");
              console.warn(err);
            }
          }
        }
      ]
    );
  };

  // Botão para continuar
  const handleContinue = () => {
    setCurrentScreen('appSelector');
  };

  // Se estiver na tela de seleção de apps
  if (currentScreen === 'appSelector') {
    return <AppSelectorScreen onBack={() => setCurrentScreen('permissions')} />;
  }

  // Tela de permissões (padrão)
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Configuração do TCC Blocker</Text>
      
      <Text style={styles.subtitle}>
        Este app precisa de 2 permissões especiais do Android para funcionar:
      </Text>

      <View style={styles.permissionCard}>
        <Text style={styles.permissionTitle}>1️⃣ Mostrar sobre outros apps</Text>
        <Text style={styles.permissionDesc}>
          Permite exibir a tela de bloqueio quando você tentar abrir um app bloqueado.
        </Text>
        <View style={styles.buttonContainer}>
          <Button
            title="Ativar Permissão de Sobreposição"
            onPress={requestOverlayPermission}
            color="#007AFF"
          />
        </View>
      </View>

      <View style={styles.permissionCard}>
        <Text style={styles.permissionTitle}>2️⃣ Acesso a dados de uso</Text>
        <Text style={styles.permissionDesc}>
          Permite que o app saiba quais aplicativos estão sendo usados para poder bloqueá-los.
        </Text>
        <View style={styles.buttonContainer}>
          <Button
            title="Ativar Permissão de Acesso de Uso"
            onPress={requestUsageStatsPermission}
            color="#007AFF"
          />
        </View>
      </View>

      <View style={styles.continueContainer}>
        <Button
          title="Continuar para Seleção de Apps →"
          onPress={handleContinue}
          color="#34C759"
        />
      </View>
     
      <Text style={styles.footer}>
        💡 Dica: Ative as duas permissões antes de continuar.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#000',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
    paddingHorizontal: 10,
  },
  permissionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginVertical: 10,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  permissionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    color: '#000',
  },
  permissionDesc: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    lineHeight: 20,
  },
  buttonContainer: {
    marginTop: 5,
  },
  continueContainer: {
    marginTop: 30,
    width: '100%',
  },
  footer: {
    marginTop: 20,
    fontSize: 13,
    color: '#888',
    textAlign: 'center',
    fontStyle: 'italic',
  }
});