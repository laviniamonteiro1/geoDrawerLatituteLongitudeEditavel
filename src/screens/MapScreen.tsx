import React, { useEffect, useState, useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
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

export default function MapScreen() {
  const mapRef = useRef<MapView>(null);
  const navigation = useNavigation<any>();

  const [userLocation, setUserLocation] = useState<LatLng | null>(null);
  const [destination, setDestination] = useState<LatLng | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [address, setAddress] = useState<string>("");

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

  useEffect(() => {
    if (userLocation && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    }
  }, [userLocation]);

  const handleSelectDestination = async (e: any) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    const dest = { latitude, longitude };

    setDestination(dest);

    if (userLocation) {
      setDistance(
        getDistance(
          userLocation.latitude,
          userLocation.longitude,
          dest.latitude,
          dest.longitude
        )
      );

      mapRef.current?.fitToCoordinates([userLocation, dest], {
        edgePadding: { top: 140, bottom: 200, left: 80, right: 80 },
        animated: true,
      });
    }

    const result = await Location.reverseGeocodeAsync(dest);
    if (result.length > 0) {
      const a = result[0];
      setAddress(`${a.street ?? ""}, ${a.subregion ?? ""} - ${a.region ?? ""}`);
    }
  };

  const centerOnUser = () => {
    if (userLocation)
      mapRef.current?.animateToRegion({
        ...userLocation,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
  };

  const centerOnDestination = () => {
    if (destination)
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
  };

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
        {/* ORIGEM */}
        {userLocation && (
          <Circle
            center={userLocation}
            radius={70}
            fillColor="rgba(0,122,255,0.25)"
            strokeColor="rgba(0,122,255,0.5)"
            strokeWidth={2}
          />
        )}


        {/* DESTINO – PENTÁGONO */}
        {destination && (
          <Polygon
            coordinates={[
              { latitude: destination.latitude + 0.0004, longitude: destination.longitude },
              { latitude: destination.latitude + 0.00015, longitude: destination.longitude + 0.00035 },
              { latitude: destination.latitude - 0.00035, longitude: destination.longitude + 0.0002 },
              { latitude: destination.latitude - 0.00035, longitude: destination.longitude - 0.0002 },
              { latitude: destination.latitude + 0.00015, longitude: destination.longitude - 0.00035 },
            ]}
            fillColor="rgba(0,200,0,0.25)"
            strokeColor="rgba(0,150,0,1)"
            strokeWidth={2}
          />
        )}





        {/* LINHA ENTRE ORIGEM E DESTINO (RESTAURADA) */}
        {userLocation && destination && (
          <Polyline
            coordinates={[userLocation, destination]}
            strokeColor="#007AFF"
            strokeWidth={4}
          />
        )}

        {destination && <Marker coordinate={destination} />}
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

      {/* CARD SUPERIOR */}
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

        <Text style={styles.addressText}>
          {destination ? address : "Toque no mapa para selecionar um destino"}
        </Text>
      </View>

      {/* LEGENDA */}
      <View style={styles.legendCard}>
        <View style={styles.legendRow}>
          <View style={styles.originCircle} />
          <Text style={styles.legendText}>Local de Origem</Text>
        </View>

        <View style={styles.legendRow}>
          <Svg width={20} height={20} style={{ marginRight: 3.5 }}>
            <SvgPolygon
              points="8,1 15,6 12,15 4,15 1,6"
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

  topHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 6,
  },

  topCardTitle: {
    fontSize: 23,
    fontWeight: "700",
    color: "#333",
  },

  row: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  infoLabel: {
    fontSize: 14,
    fontWeight: "600",
  },

  infoValue: {
    fontSize: 14,
  },

  addressText: {
    marginTop: 6,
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

  legendText: {
    fontSize: 14,
  },
});
