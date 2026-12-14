import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, Linking, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { destination, dismissOverlay, observePage, siteRoot } from './navigation';

const origin = siteRoot(process.env.EXPO_PUBLIC_SITE_URL || 'https://sanxingdui-expo.vercel.app');
const source = { uri: origin + '/' };

function navigate(url) {
  const target = destination(origin, url);
  if (target === 'browser') {
    Linking.openURL(url).catch(() => Alert.alert('无法打开链接', '请检查手机是否安装了浏览器。'));
  }
  return target === 'site';
}

export default function App() {
  const web = useRef(null);
  const overlay = useRef(false);
  const history = useRef(false);
  const [dark, setDark] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!web.current) return false;
      if (overlay.current) web.current.injectJavaScript(dismissOverlay);
      else if (history.current) web.current.goBack();
      else return false;
      return true;
    });
    return () => back.remove();
  }, []);

  function fail() {
    overlay.current = history.current = false;
    setDark(false);
    setFailed(true);
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.screen, dark && styles.dark]}>
        <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
        {failed ? (
          <View style={styles.center}>
            <Text style={styles.title}>暂时无法打开展览</Text>
            <Text style={styles.hint}>请检查网络连接，或稍后重试。</Text>
            <Pressable accessibilityRole="button" onPress={() => setFailed(false)} style={styles.button}>
              <Text style={styles.label}>重新加载</Text>
            </Pressable>
          </View>
        ) : (
          <WebView
            ref={web}
            source={source}
            originWhitelist={['*']}
            onShouldStartLoadWithRequest={({ url }) => navigate(url)}
            onOpenWindow={({ nativeEvent }) => navigate(nativeEvent.targetUrl)}
            thirdPartyCookiesEnabled={false}
            allowFileAccess={false}
            mixedContentMode="never"
            mediaPlaybackRequiresUserAction={false}
            startInLoadingState
            renderLoading={() => <ActivityIndicator style={[StyleSheet.absoluteFill, styles.center]} size="large" color="#365746" />}
            onLoadStart={() => { overlay.current = false; }}
            onNavigationStateChange={state => { history.current = state.canGoBack; }}
            injectedJavaScript={observePage}
            onMessage={({ nativeEvent }) => {
              if (destination(origin, nativeEvent.url) !== 'site') return;
              try {
                const page = JSON.parse(nativeEvent.data);
                overlay.current = page.overlay === true;
                setDark(page.dark === true);
              } catch { /* 忽略网页发来的其他消息。 */ }
            }}
            onError={fail}
            onHttpError={fail}
            onRenderProcessGone={fail}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f4f3ed' },
  dark: { backgroundColor: '#18221d' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f4f3ed' },
  title: { fontSize: 23, color: '#253a31', fontWeight: '600' },
  hint: { marginTop: 12, color: '#626b62' },
  button: { marginTop: 26, paddingHorizontal: 32, paddingVertical: 14, backgroundColor: '#365746', borderRadius: 4 },
  label: { color: '#fff', fontSize: 16 }
});
