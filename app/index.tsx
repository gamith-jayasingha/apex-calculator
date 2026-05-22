import React, { useRef, useState, useCallback, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  Platform,
  ActivityIndicator,
  StatusBar,
  TouchableOpacity,
  useColorScheme,
  Animated,
} from "react-native";
import { WebView } from "react-native-webview";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { subscribeNetInfo } from "@/lib/netinfo";
import Colors from "@/constants/colors";

const TARGET_URL = "https://calculator.thehadoc.com/";

const INJECTED_JS = `
  (function() {
    var meta = document.querySelector('meta[name="viewport"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'viewport';
      document.head.appendChild(meta);
    }
    meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no';

    var lastTouchEnd = 0;
    document.addEventListener('touchend', function(event) {
      var now = Date.now();
      if (now - lastTouchEnd <= 300) { event.preventDefault(); }
      lastTouchEnd = now;
    }, { passive: false });

    document.addEventListener('touchmove', function(event) {
      if (event.touches.length > 1) { event.preventDefault(); }
    }, { passive: false });

    var style = document.createElement('style');
    style.innerHTML = [
      '* {',
      '  -webkit-user-select: none !important;',
      '  -moz-user-select: none !important;',
      '  user-select: none !important;',
      '  -webkit-touch-callout: none !important;',
      '  -webkit-tap-highlight-color: transparent !important;',
      '}',
      '::-webkit-scrollbar { display: none; }'
    ].join('\\n');
    document.head.appendChild(style);

    document.addEventListener('contextmenu', function(e) { e.preventDefault(); }, false);
    true;
  })();
`;

export default function CalculatorScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;

  const webViewRef = useRef<WebView>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  const [hasError, setHasError] = useState(false);
  const fadeIn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const unsubscribe = subscribeNetInfo((offline) => {
      setIsOffline(offline);
      if (!offline && hasError) {
        setHasError(false);
        webViewRef.current?.reload();
      }
    });
    return () => unsubscribe();
  }, [hasError]);

  useEffect(() => {
    if (!isLoading) {
      Animated.timing(fadeIn, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [isLoading, fadeIn]);

  const handleReload = useCallback(() => {
    setHasError(false);
    setIsLoading(true);
    fadeIn.setValue(0);
    webViewRef.current?.reload();
  }, [fadeIn]);

  const handleError = useCallback(() => {
    setIsLoading(false);
    setHasError(true);
  }, []);

  const showOffline = isOffline || hasError;

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={[styles.root, { backgroundColor: theme.header }]}>
      <StatusBar
        barStyle={theme.statusBar}
        backgroundColor={theme.header}
        translucent={false}
      />

      {/* ── HEADER ── */}
      <View
        style={[
          styles.header,
          {
            paddingTop: topPadding,
            backgroundColor: theme.header,
          },
        ]}
      >
        <View style={styles.headerContent}>
          <Ionicons
            name="calculator"
            size={20}
            color={theme.headerText}
            style={styles.headerIcon}
          />
          <Text style={[styles.headerTitle, { color: theme.headerText }]}>
            Apex Calculator
          </Text>
          <TouchableOpacity
            onPress={handleReload}
            style={styles.headerReloadBtn}
            activeOpacity={0.7}
          >
            <Ionicons name="refresh" size={20} color={theme.headerText} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── BODY ── */}
      <View style={[styles.body, { backgroundColor: theme.background, paddingBottom: bottomPadding }]}>
        {showOffline ? (
          <OfflineScreen
            isDark={isDark}
            theme={theme}
            onRetry={handleReload}
          />
        ) : (
          <>
            <Animated.View style={[styles.webviewWrap, { opacity: fadeIn }]}>
              <WebView
                ref={webViewRef}
                source={{ uri: TARGET_URL }}
                style={[styles.webview, { backgroundColor: theme.surface }]}
                injectedJavaScript={INJECTED_JS}
                injectedJavaScriptBeforeContentLoaded={INJECTED_JS}
                onLoadEnd={() => setIsLoading(false)}
                onError={handleError}
                onHttpError={handleError}
                bounces={false}
                overScrollMode="never"
                showsHorizontalScrollIndicator={false}
                showsVerticalScrollIndicator={false}
                allowsInlineMediaPlayback
                mediaPlaybackRequiresUserAction={false}
                scalesPageToFit={false}
                scrollEnabled={true}
                nestedScrollEnabled={false}
                applicationNameForUserAgent="ApexCalculator/1.0"
                onMessage={() => {}}
                javaScriptEnabled
                domStorageEnabled
                cacheEnabled={true}
                contentInset={{ top: 0, left: 0, bottom: 0, right: 0 }}
                automaticallyAdjustContentInsets={false}
                contentInsetAdjustmentBehavior="never"
              />
            </Animated.View>

            {isLoading && (
              <View
                style={[
                  styles.loadingOverlay,
                  { backgroundColor: theme.loadingBg },
                ]}
              >
                <ActivityIndicator size="large" color={theme.tint} />
                <Text
                  style={[styles.loadingText, { color: theme.textSecondary }]}
                >
                  Loading…
                </Text>
              </View>
            )}
          </>
        )}
      </View>

    </View>
  );
}


function OfflineScreen({
  isDark,
  theme,
  onRetry,
}: {
  isDark: boolean;
  theme: (typeof Colors)["light"];
  onRetry: () => void;
}) {
  return (
    <View
      style={[styles.offlineContainer, { backgroundColor: theme.offlineBg }]}
    >
      <View
        style={[
          styles.offlineIconWrap,
          { backgroundColor: isDark ? "#1E293B" : "#E2E8F0" },
        ]}
      >
        <Ionicons
          name="cloud-offline-outline"
          size={56}
          color={isDark ? "#60A5FA" : "#2563EB"}
        />
      </View>

      <Text style={[styles.offlineTitle, { color: theme.text }]}>
        No Connection
      </Text>
      <Text style={[styles.offlineSubtitle, { color: theme.textSecondary }]}>
        Internet connection is required{"\n"}to use Apex Calculator.
      </Text>

      <TouchableOpacity
        onPress={onRetry}
        activeOpacity={0.85}
        style={[
          styles.retryBtn,
          { backgroundColor: isDark ? "#2563EB" : "#2563EB" },
        ]}
      >
        <Ionicons name="refresh" size={18} color="#fff" style={{ marginRight: 8 }} />
        <Text style={styles.retryBtnText}>Try Again</Text>
      </TouchableOpacity>
    </View>
  );
}

const HEADER_HEIGHT = 48;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },

  /* Header */
  header: {
    zIndex: 10,
  },
  headerContent: {
    height: HEADER_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  headerIcon: {
    marginRight: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.2,
  },
  headerReloadBtn: {
    padding: 6,
    borderRadius: 8,
  },

  /* Body */
  body: {
    flex: 1,
    overflow: "hidden",
  },
  webviewWrap: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },

  /* Offline */
  offlineContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    gap: 16,
  },
  offlineIconWrap: {
    width: 104,
    height: 104,
    borderRadius: 52,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  offlineTitle: {
    fontSize: 22,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  offlineSubtitle: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
  retryBtn: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 14,
  },
  retryBtnText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
  },
});
