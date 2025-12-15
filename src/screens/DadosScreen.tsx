import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";

import { useLocation } from "../hooks/useLocation";

type DrawerParamList = {
  Main: undefined;
  Map: undefined;
};

type NavProps = DrawerNavigationProp<DrawerParamList, "Main">;

export default function DadosScreen() {
  const { location } = useLocation();
  const coords = location?.coords;

  const navigation = useNavigation<NavProps>();

  const [address, setAddress] = useState<{
    street: string;
    name: string;
    district: string;
    city: string;
    postalCode: string;
    country: string;
  } | null>(null);

  const [loadingAddress, setLoadingAddress] = useState(true);

  // =============================================================
  // BUSCA ENDEREÇO REAL A PARTIR DAS COORDENADAS
  // =============================================================
  useEffect(() => {
    const loadAddress = async () => {
      if (!coords) return;

      setLoadingAddress(true);

      const result = await Location.reverseGeocodeAsync({
        latitude: coords.latitude,
        longitude: coords.longitude,
      });

      if (result.length > 0) {
        const a = result[0];

        setAddress({
          street: a.street ?? "—",
          name: a.name ?? "—",
          district: a.district ?? "—",
          city: a.subregion ?? "—",
          postalCode: a.postalCode ?? "—",
          country: a.country ?? "—",
        });
      }

      setLoadingAddress(false);
    };

    loadAddress();
  }, [coords]);

  return (
    <View style={styles.container}>
      {/* ================= HEADER COM MENU ================= */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => navigation.openDrawer()}
        >
          <Ionicons name="menu" size={26} color="#333" />
        </TouchableOpacity>

        <Text style={styles.title}>Explorando a Geo-Localização</Text>
      </View>

      {/* ================= BOTÃO MAPA ================= */}
      <TouchableOpacity
        style={styles.mapButton}
        onPress={() => navigation.navigate("Map")}
      >
        <Text style={styles.mapButtonText}>🗺️ Abrir Mapa Interativo</Text>
      </TouchableOpacity>

      {/* ================= CARD COORDENADAS ================= */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📍 Coordenadas</Text>

        <View style={styles.cardRow}>
          <Text style={styles.itemLabel}>Latitude:</Text>
          <Text style={styles.itemValue}>
            {coords?.latitude?.toFixed(6) ?? "—"}
          </Text>
        </View>

        <View style={styles.cardRow}>
          <Text style={styles.itemLabel}>Longitude:</Text>
          <Text style={styles.itemValue}>
            {coords?.longitude?.toFixed(6) ?? "—"}
          </Text>
        </View>
      </View>

      {/* ================= CARD MÉTRICAS ================= */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>🧭 Métricas</Text>

        <View style={styles.cardRow}>
          <Text style={styles.itemLabel}>Altitude:</Text>
          <Text style={styles.itemValue}>{coords?.altitude ?? "—"}</Text>
        </View>

        <View style={styles.cardRow}>
          <Text style={styles.itemLabel}>Precisão:</Text>
          <Text style={styles.itemValue}>{coords?.accuracy ?? "—"}</Text>
        </View>

        <View style={styles.cardRow}>
          <Text style={styles.itemLabel}>Velocidade:</Text>
          <Text style={styles.itemValue}>{coords?.speed ?? "—"}</Text>
        </View>

        <View style={styles.cardRow}>
          <Text style={styles.itemLabel}>Heading:</Text>
          <Text style={styles.itemValue}>{coords?.heading ?? "—"}</Text>
        </View>
      </View>

      {/* ================= CARD ENDEREÇO ================= */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📌 Endereço Aproximado</Text>

        <View style={styles.cardContent}>
          {loadingAddress ? (
            <ActivityIndicator size="small" color={BLUE} />
          ) : address ? (
            <>
              <Text style={styles.item}>
                {address.street}, {address.name}
              </Text>
              <Text style={styles.item}>{address.district}</Text>
              <Text style={styles.item}>
                {address.city}, {address.postalCode}
              </Text>
              <Text style={styles.item}>{address.country}</Text>
            </>
          ) : (
            <Text style={styles.item}>Endereço não encontrado</Text>
          )}
        </View>
      </View>
    </View>
  );
}

const BLUE = "#3478f6";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f2f2f7",
    paddingTop: 50,
    paddingHorizontal: 18,
  },

  /* ================= HEADER ================= */
 header: {
  backgroundColor: "#f2f2f7",
  paddingHorizontal: 16,
  paddingVertical: 14,
  flexDirection: "row",
  alignItems: "center",
  marginBottom: 20
},

  menuButton: {
    marginRight: 12,
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#333",
  },

  /* ================= BOTÃO MAPA ================= */
  mapButton: {
    backgroundColor: BLUE,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 8,
    marginBottom: 18,
  },

  mapButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  /* ================= CARDS ================= */
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    marginBottom: 16,
    paddingVertical: 14,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 4,
    elevation: 2,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
    marginBottom: 8,
    paddingHorizontal: 16,
  },

  cardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 6,
  },

  itemLabel: {
    fontSize: 15,
    color: "#555",
  },

  itemValue: {
    fontSize: 15,
    fontWeight: "600",
    color: BLUE,
  },

  cardContent: {
    paddingHorizontal: 16,
    paddingBottom: 4,
  },

  item: {
    fontSize: 15,
    paddingVertical: 4,
    color: "#555",
  },
});
