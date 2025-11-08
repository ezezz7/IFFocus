import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  BackHandler,
  Animated,
  Dimensions,
} from 'react-native';

const { width, height } = Dimensions.get('window');

export default function BlockScreen({ appName = 'este aplicativo', onClose }) {
  const [scaleAnim] = useState(new Animated.Value(0));
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    // Animação de entrada
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 8,
      tension: 40,
      useNativeDriver: true,
    }).start();

    // Bloqueia o botão voltar do Android
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      setAttempts(prev => prev + 1);
      return true; // Bloqueia a ação de voltar
    });

    return () => backHandler.remove();
  }, []);

  const messages = [
    '🚫 Este aplicativo está bloqueado!',
    '📚 Hora de focar nos estudos!',
    '🎯 Sem desviar o foco!',
    '💪 Você consegue resistir!',
    '⏰ Use seu tempo com sabedoria!',
  ];

  const randomMessage = messages[Math.floor(Math.random() * messages.length)];

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.card,
          {
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <Text style={styles.emoji}>🔒</Text>
        
        <Text style={styles.title}>{randomMessage}</Text>
        
        <Text style={styles.appName}>{appName}</Text>
        
        <View style={styles.divider} />
        
        <Text style={styles.message}>
          Este aplicativo foi bloqueado para ajudar você a manter o foco.
        </Text>

        <Text style={styles.tip}>
          💡 Desative o bloqueio nas configurações do TCCBlocker se necessário.
        </Text>

        {attempts > 0 && (
          <View style={styles.attemptsContainer}>
            <Text style={styles.attemptsText}>
              Tentativas de sair: {attempts}
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => {
            if (onClose) onClose();
            BackHandler.exitApp(); // Fecha o app bloqueado
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.closeButtonText}>Fechar App</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Fundo que impede toques */}
      <View style={styles.overlay} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    width: width * 0.85,
    maxWidth: 400,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  emoji: {
    fontSize: 80,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF3B30',
    textAlign: 'center',
    marginBottom: 10,
  },
  appName: {
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 20,
  },
  message: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 15,
  },
  tip: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
    marginBottom: 25,
  },
  attemptsContainer: {
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 20,
  },
  attemptsText: {
    fontSize: 14,
    color: '#FF3B30',
    fontWeight: '600',
  },
  closeButton: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 25,
    width: '100%',
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});