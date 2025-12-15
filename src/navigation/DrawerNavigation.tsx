import React from 'react';

import { createDrawerNavigator } from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons';
import DadosScreen from '../screens/DadosScreen';
import MapScreen from '../screens/MapScreen';

const Drawer = createDrawerNavigator();


export default function DrawerNavigation() {
  return (

    <Drawer.Navigator
      screenOptions={{
    
        headerShown: false,

        drawerActiveTintColor: '#3478f6',

   
        drawerActiveBackgroundColor: '#EEF2FF',

 
        drawerInactiveTintColor: '#333',

        drawerStyle: {
          backgroundColor: '#fff',
          width: 280,
        },

     
        drawerLabelStyle: {
          marginLeft: 10,
          fontSize: 15,
          fontWeight: '500',
        },
      }}
    >

      {/* ================================
          TELA PRINCIPAL (INÍCIO)
         ================================ */}
      <Drawer.Screen
        name="Main"
        component={DadosScreen}
        options={{
    
          drawerLabel: 'Dados',

        
          drawerIcon: ({ color, size }) => (
            <Ionicons
              name="information-circle-outline"
              size={25}
              color={color}
            />
          ),
        }}
      />

      {/* ================================
          TELA DO MAPA
         ================================ */}
      <Drawer.Screen
        name="Map"
        component={MapScreen}
        options={{
      
          drawerLabel: 'Mapa Interativo',

        
          drawerIcon: ({ color, size }) => (
            <Ionicons
              name="map-outline"
              size={22}
              color={color}
            />
          ),
        }}
      />

    </Drawer.Navigator>
  );
}
