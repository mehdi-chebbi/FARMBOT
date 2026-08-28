import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, Animated, StyleSheet } from "react-native";
import { Audio } from "expo-av";
import { Pause, X } from "lucide-react-native";

export default function AudioRecorderUI({ recording, onStop }) {
  const [duration, setDuration] = useState(0);
  const [sound, setSound] = useState<Audio.Recording | null>(null);
  const [waveAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    let interval: any;
    if (recording) {
      interval = setInterval(async () => {
        const status = await recording.getStatusAsync();
        setDuration(Math.floor((status.durationMillis || 0) / 1000));
      }, 200);

      Animated.loop(
        Animated.sequence([
          Animated.timing(waveAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
          Animated.timing(waveAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
        ])
      ).start();
    }

    return () => clearInterval(interval);
  }, [recording]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m < 10 ? "0" + m : m}:${s < 10 ? "0" + s : s}`;
  };

  if (!recording) return null;

  return (
    <View style={styles.container}>
      <View style={styles.waveContainer}>
        {[...Array(20)].map((_, i) => (
          <Animated.View
            key={i}
            style={[
              styles.bar,
              {
                height: waveAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [10, 40],
                }),
              },
            ]}
          />
        ))}
      </View>

      <Text style={styles.time}>{formatTime(duration)}</Text>

      <View style={styles.controls}>
        <TouchableOpacity onPress={onStop}>
          <Pause size={24} color="white" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onStop(true)}>
          <X size={24} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#007AFF",
    padding: 12,
    borderRadius: 12,
    marginVertical: 8,
    alignItems: "center",
  },
  waveContainer: {
    flexDirection: "row",
    gap: 2,
    alignItems: "flex-end",
    marginBottom: 8,
  },
  bar: {
    width: 3,
    backgroundColor: "white",
    marginHorizontal: 1,
  },
  time: {
    color: "white",
    fontWeight: "bold",
  },
  controls: {
    flexDirection: "row",
    marginTop: 8,
    gap: 20,
  },
});
