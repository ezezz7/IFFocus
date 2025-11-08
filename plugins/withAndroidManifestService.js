const { withAndroidManifest, withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const withAndroidManifestService = (config) => {
  // Adiciona o service no AndroidManifest
  config = withAndroidManifest(config, async (config) => {
    const androidManifest = config.modResults;
    const application = androidManifest.manifest.application[0];

    // Garante que array de services existe
    if (!application.service) {
      application.service = [];
    }

    // Remove services duplicados se existirem
    application.service = application.service.filter(
      (service) => {
        const name = service.$['android:name'];
        return name !== 'com.ezezz.TCCBlocker.AppMonitorService' && 
               name !== '.AppMonitorService';
      }
    );

    // Adiciona o service de monitoramento
    application.service.push({
      $: {
        'android:name': 'com.ezezz.TCCBlocker.AppMonitorService',
        'android:enabled': 'true',
        'android:exported': 'false',
        'android:permission': 'android.permission.BIND_ACCESSIBILITY_SERVICE',
      },
      'intent-filter': [
        {
          action: [
            {
              $: {
                'android:name': 'android.accessibilityservice.AccessibilityService',
              },
            },
          ],
        },
      ],
      'meta-data': [
        {
          $: {
            'android:name': 'android.accessibilityservice',
            'android:resource': '@xml/accessibility_service_config',
          },
        },
      ],
    });

    return config;
  });

  // Cria o arquivo Java do AppMonitorService
  config = withDangerousMod(config, [
    'android',
    async (config) => {
      const javaDir = path.join(
        config.modRequest.platformProjectRoot, 
        'app/src/main/java/com/ezezz/TCCBlocker'
      );
      
      // Cria o diretório se não existir
      if (!fs.existsSync(javaDir)) {
        fs.mkdirSync(javaDir, { recursive: true });
      }

      const javaContent = `package com.ezezz.TCCBlocker;

import android.accessibilityservice.AccessibilityService;
import android.view.accessibility.AccessibilityEvent;
import android.util.Log;
import android.content.Intent;
import android.content.Context;
import android.content.SharedPreferences;
import org.json.JSONArray;
import java.util.Map;

public class AppMonitorService extends AccessibilityService {

    private static final String TAG = "AppMonitorService";
    private String lastPackage = "";
    private static final String ASYNC_STORAGE_PREFIX = "@blocked_apps";

    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        if (event.getEventType() == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) {
            String packageName = event.getPackageName() != null ? event.getPackageName().toString() : "";
            
            // Ignora o próprio TCCBlocker
            if (packageName.equals("com.ezezz.TCCBlocker")) {
                return;
            }

            // Evita processar o mesmo app múltiplas vezes seguidas
            if (!packageName.equals(lastPackage) && !packageName.isEmpty()) {
                lastPackage = packageName;
                Log.d(TAG, "App detectado: " + packageName);

                // Verifica se o app está bloqueado
                if (isAppBlocked(packageName)) {
                    Log.d(TAG, "🚫 APP BLOQUEADO DETECTADO: " + packageName);
                    
                    // Abre o TCCBlocker para mostrar a tela de bloqueio
                    Intent intent = new Intent(this, MainActivity.class);
                    intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
                    intent.putExtra("showBlock", true);
                    intent.putExtra("blockedPackage", packageName);
                    startActivity(intent);
                    
                    // Força voltar ao home para não deixar o app bloqueado visível
                    Intent homeIntent = new Intent(Intent.ACTION_MAIN);
                    homeIntent.addCategory(Intent.CATEGORY_HOME);
                    homeIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(homeIntent);
                }
            }
        }
    }

    private boolean isAppBlocked(String packageName) {
        try {
            // Lê do AsyncStorage do React Native
            SharedPreferences prefs = getSharedPreferences("RCTAsyncLocalStorage_V1", Context.MODE_PRIVATE);
            
            // O AsyncStorage salva com a chave exata, não precisa de prefixo
            String blockedAppsJson = prefs.getString(ASYNC_STORAGE_PREFIX, null);
            
            Log.d(TAG, "Tentando ler chave: " + ASYNC_STORAGE_PREFIX);
            Log.d(TAG, "Valor bruto lido: " + blockedAppsJson);
            
            if (blockedAppsJson != null) {
                // O AsyncStorage às vezes envolve o valor em aspas duplas extras
                // Remove essas aspas se existirem
                blockedAppsJson = blockedAppsJson.trim();
                if (blockedAppsJson.startsWith("\\"") && blockedAppsJson.endsWith("\\"")) {
                    blockedAppsJson = blockedAppsJson.substring(1, blockedAppsJson.length() - 1);
                    // Depois de remover as aspas externas, remove escapes
                    blockedAppsJson = blockedAppsJson.replace("\\\\\\\\", "");
                }
                
                Log.d(TAG, "Lista de bloqueados (após limpeza): " + blockedAppsJson);
                
                JSONArray jsonArray = new JSONArray(blockedAppsJson);
                for (int i = 0; i < jsonArray.length(); i++) {
                    String blockedPackage = jsonArray.getString(i);
                    Log.d(TAG, "Comparando: " + packageName + " com " + blockedPackage);
                    if (blockedPackage.equals(packageName)) {
                        return true;
                    }
                }
            } else {
                Log.d(TAG, "❌ Nenhum dado encontrado na chave: " + ASYNC_STORAGE_PREFIX);
                
                // DEBUG: Lista todas as chaves para ver o que existe
                Map<String, ?> allEntries = prefs.getAll();
                Log.d(TAG, "📋 Todas as chaves no AsyncStorage:");
                for (Map.Entry<String, ?> entry : allEntries.entrySet()) {
                    Log.d(TAG, "  - Chave: " + entry.getKey() + " | Valor: " + entry.getValue());
                }
            }
        } catch (Exception e) {
            Log.e(TAG, "Erro ao verificar apps bloqueados: " + e.getMessage());
            e.printStackTrace();
        }
        
        return false;
    }

    @Override
    public void onInterrupt() {
        Log.d(TAG, "Service interrompido");
    }

    @Override
    protected void onServiceConnected() {
        super.onServiceConnected();
        Log.d(TAG, "✅ Service conectado - Monitoramento ATIVO!");
    }
}`;

      const javaPath = path.join(javaDir, 'AppMonitorService.java');
      fs.writeFileSync(javaPath, javaContent);
      console.log('✅ AppMonitorService.java criado em:', javaPath);

      return config;
    },
  ]);

  // Cria o arquivo XML de configuração do Accessibility Service
  config = withDangerousMod(config, [
    'android',
    async (config) => {
      const xmlDir = path.join(config.modRequest.platformProjectRoot, 'app/src/main/res/xml');
      
      // Cria o diretório se não existir
      if (!fs.existsSync(xmlDir)) {
        fs.mkdirSync(xmlDir, { recursive: true });
      }

      const xmlContent = `<?xml version="1.0" encoding="utf-8"?>
<accessibility-service
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes="typeWindowStateChanged"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:accessibilityFlags="flagDefault"
    android:canRetrieveWindowContent="true"
    android:description="@string/accessibility_service_description"
    android:notificationTimeout="100" />
`;

      const xmlPath = path.join(xmlDir, 'accessibility_service_config.xml');
      fs.writeFileSync(xmlPath, xmlContent);

      return config;
    },
  ]);

  // Adiciona a string de descrição
  config = withDangerousMod(config, [
    'android',
    async (config) => {
      const stringsPath = path.join(
        config.modRequest.platformProjectRoot,
        'app/src/main/res/values/strings.xml'
      );

      let stringsContent = `<resources>
    <string name="app_name">TCCBlocker</string>
    <string name="accessibility_service_description">Permite que o TCCBlocker monitore quais aplicativos estão sendo usados para poder bloqueá-los quando necessário. Esta permissão é essencial para o funcionamento do app.</string>
</resources>`;

      // Se o arquivo já existe, tenta preservar o conteúdo e adicionar nossa string
      if (fs.existsSync(stringsPath)) {
        const existingContent = fs.readFileSync(stringsPath, 'utf8');
        
        // Se já não tem nossa string, adiciona
        if (!existingContent.includes('accessibility_service_description')) {
          stringsContent = existingContent.replace(
            '</resources>',
            '    <string name="accessibility_service_description">Permite que o TCCBlocker monitore quais aplicativos estão sendo usados para poder bloqueá-los quando necessário. Esta permissão é essencial para o funcionamento do app.</string>\n</resources>'
          );
        } else {
          stringsContent = existingContent;
        }
      }

      fs.writeFileSync(stringsPath, stringsContent);

      return config;
    },
  ]);

  return config;
};

module.exports = withAndroidManifestService;