import { useEffect, useState } from "react";
import * as Location from "expo-location";

export function useLocation() {
  const [location, setLocation] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadLocation() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Permissão negada");
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });

      setLocation(loc);
    } catch (err) {
      setError("Erro ao obter localização");
    }
  }

  useEffect(() => {
    loadLocation();
  }, []);

  return { location, error, reload: loadLocation };
}
