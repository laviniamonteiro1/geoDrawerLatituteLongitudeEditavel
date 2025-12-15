import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Keyboard,
  Alert,
} from "react-native";
import MapView, {
  Marker,
  Polyline,
  Circle,
  Polygon,
  LatLng,
} from "react-native-maps";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import Svg, { Polygon as SvgPolygon } from "react-native-svg";

function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) ** 2;

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 1000;
}

function makeRegularPolygon(center: LatLng, sides: number, radiusDeg: number) {
  const points: LatLng[] = [];
  const step = (2 * Math.PI) / sides;

  for (let i = 0; i < sides; i++) {
    const angle = i * step;
    points.push({
      latitude: center.latitude + radiusDeg * Math.cos(angle),
      longitude: center.longitude + radiusDeg * Math.sin(angle),
    });
  }
  return points;
}

export default function MapScreen() {
  const mapRef = useRef<MapView>(null);
  const navigation = useNavigation<any>();

  const [userLocation, setUserLocation] = useState<LatLng | null>(null);
  const [destination, setDestination] = useState<LatLng | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [address, setAddress] = useState<string>("");

  const [inputLat, setInputLat] = useState<string>("");
  const [inputLon, setInputLon] = useState<string>("");

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const initialPos = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };

      setUserLocation(initialPos);

      mapRef.current?.animateToRegion({
        ...initialPos,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });

      Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 1 },
        (locUpdate) => {
          const pos = {
            latitude: locUpdate.coords.latitude,
            longitude: locUpdate.coords.longitude,
          };

          setUserLocation(pos);

          if (destination) {
            setDistance(
              getDistance(
                pos.latitude,
                pos.longitude,
                destination.latitude,
                destination.longitude
              )
            );
          }
        }
      );
    })();
  }, []);

  const fitMarkers = (origin: LatLng, dest: LatLng) => {
    mapRef.current?.fitToCoordinates([origin, dest], {
      edgePadding: { top: 140, bottom: 200, left: 80, right: 80 },
      animated: true,
    });
  };

  const applyDestination = async (dest: LatLng) => {
    setDestination(dest);
    setInputLat(String(dest.latitude));
    setInputLon(String(dest.longitude));

    if (userLocation) {
      setDistance(
        getDistance(
          userLocation.latitude,
          userLocation.longitude,
          dest.latitude,
          dest.longitude
        )
      );
      fitMarkers(userLocation, dest);
    }

    const result = await Location.reverseGeocodeAsync(dest);
    if (result.length > 0) {
      const a = result[0];
      setAddress(`${a.street ?? ""}, ${a.subregion ?? ""} - ${a.region ?? ""}`);
    } else {
      setAddress("");
    }
  };

  const handleSelectDestination = async (e: any) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    await applyDestination({ latitude, longitude });
  };

  const handleManualDestination = async () => {
    const lat = parseFloat(inputLat.replace(",", "."));
    const lon = parseFloat(inputLon.replace(",", "."));

    if (Number.isNaN(lat) || Number.isNaN(lon)) {
      Alert.alert("Erro", "Digite uma latitude e longitude válidas.");
      return;
    }

    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      Alert.alert(
        "Erro",
        "Latitude deve estar entre -90 e 90. Longitude entre -180 e 180."
      );
      return;
    }

    Keyboard.dismiss();
    await applyDestination({ latitude: lat, longitude: lon });
  };

  const centerOnUser = () => {
    if (!userLocation) return;

    mapRef.current?.animateToRegion({
      ...userLocation,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  const centerOnDestination = () => {
    if (!destination) return;

    mapRef.current?.animateToRegion({
      ...destination,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  const clearRoute = () => {
    setDestination(null);
    setDistance(null);
    setAddress("");
    setInputLat("");
    setInputLon("");
  };

  const destinationOctagon = destination
    ? makeRegularPolygon(destination, 8, 0.00035)
    : [];

  return (
    <View style={{ flex: 1 }}>
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        showsUserLocation
        initialRegion={{
          latitude: userLocation?.latitude ?? -15.8,
          longitude: userLocation?.longitude ?? -47.9,
          latitudeDelta: 0.03,
          longitudeDelta: 0.03,
        }}
        onPress={handleSelectDestination}
      >
        {userLocation && (
          <Circle
            center={userLocation}
            radius={70}
            fillColor="rgba(0,122,255,0.25)"
            strokeColor="rgba(0,122,255,0.5)"
            strokeWidth={2}
          />
        )}

        {/* DESTINO – TRIÂNGULO */}
        {destination && (
          <Polygon
            coordinates={[
              { latitude: destination.latitude + 0.0004, longitude: destination.longitude },
              { latitude: destination.latitude - 0.00035, longitude: destination.longitude + 0.0003 },
              { latitude: destination.latitude - 0.00035, longitude: destination.longitude - 0.0003 },
            ]}
            fillColor="rgba(0,200,0,0.25)"
            strokeColor="rgba(0,150,0,1)"
            strokeWidth={2}
          />
        )}

        {destination && <Marker coordinate={destination} pinColor="red" />}

        {userLocation && destination && (
          <Polyline
            coordinates={[userLocation, destination]}
            strokeColor="#007AFF"
            strokeWidth={4}
          />
        )}
      </MapView>

      {/* BOTÕES LATERAIS */}
      <TouchableOpacity style={[styles.fab, { bottom: 260 }]} onPress={centerOnUser}>
        <Ionicons name="locate-outline" size={22} color="black" />
      </TouchableOpacity>

      <TouchableOpacity style={[styles.fab, { bottom: 200 }]} onPress={centerOnDestination}>
        <Ionicons name="flag-outline" size={22} color="black" />
      </TouchableOpacity>

      <TouchableOpacity style={[styles.fab, { bottom: 140 }]} onPress={clearRoute}>
        <Ionicons name="trash-outline" size={22} color="black" />
      </TouchableOpacity>

      {/* CARD SUPERIOR COM MENU */}
      <View style={styles.topCard}>
        <View style={styles.topHeader}>
          <TouchableOpacity onPress={() => navigation.openDrawer()}>
            <Ionicons name="menu" size={26} color="#333" />
          </TouchableOpacity>

          <Text style={styles.topCardTitle}>Rota Dinâmica</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.infoLabel}>Lat: </Text>
          <Text style={styles.infoValue}>
            {destination ? destination.latitude.toFixed(5) : "—"}
          </Text>

          <Text style={styles.infoLabel}> | Lon: </Text>
          <Text style={styles.infoValue}>
            {destination ? destination.longitude.toFixed(5) : "—"}
          </Text>

          <Text style={styles.infoLabel}> | Dist: </Text>
          <Text style={styles.infoValue}>
            {distance ? (distance / 1000).toFixed(2) + " km" : "0 km"}
          </Text>
        </View>

        <View style={styles.inputRow}>
          <TextInput
            value={inputLat}
            onChangeText={setInputLat}
            placeholder="Latitude"
            keyboardType="default"
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.input}
          />
          <TextInput
            value={inputLon}
            onChangeText={setInputLon}
            placeholder="Longitude"
            keyboardType="default"
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.input}
          />
          <TouchableOpacity style={styles.okButton} onPress={handleManualDestination}>
            <Text style={styles.okText}>OK</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.addressText}>
          {destination ? address : "Toque no mapa ou digite as coordenadas"}
        </Text>
      </View>

      <View style={styles.legendCard}>
        <View style={styles.legendRow}>
          <View style={styles.originCircle} />
          <Text style={styles.legendText}>Local de Origem</Text>
        </View>

        <View style={styles.legendRow}>
          <Svg width={16} height={16} style={{ marginRight: 3.5 }}>
            <SvgPolygon
              points="8,1 15,15 1,15"
              fill="rgba(0,200,0,0.3)"
            />
          </Svg>
          <Text style={styles.legendText}>Local de Chegada</Text>
        </View>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    right: 20,
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 40,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },

  topCard: {
    position: "absolute",
    top: 40,
    left: 20,
    right: 20,
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
    elevation: 4,
  },

  /* 🔹 HEADER DO CARD (menu + título) */
  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 6,
  },

  topCardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#333",
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },

  infoLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#444",
  },

  infoValue: {
    fontSize: 14,
    color: "#333",
  },

  inputRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
    alignItems: "center",
  },

  input: {
    flex: 1,
    height: 36,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 10,
    fontSize: 14,
    backgroundColor: "#fff",
  },

  okButton: {
    backgroundColor: "#007AFF",
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },

  okText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },

  addressText: {
    marginTop: 8,
    fontSize: 13,
    color: "#777",
  },

  legendCard: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    padding: 14,
    backgroundColor: "#fff",
    borderRadius: 12,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },

  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 3,
  },

  originCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "rgba(0,122,255,0.3)",
    marginRight: 8,
  },

  destinationSquare: {
    width: 16,
    height: 16,
    backgroundColor: "rgba(0,200,0,0.3)",
    marginRight: 8,
  },

  legendText: {
    fontSize: 14,
    color: "#444",
  },
});

