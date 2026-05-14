"use client";

import { useEffect, useState } from "react";
import { api } from "../../services/api";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar, Pie, Line } from "react-chartjs-2";

type ProductoItem = {
  nombre: string;
  precio: number;
};

type ItemSubpedido = {
  producto: ProductoItem;
  cantidad: number;
  subtotal: number;
};

type Subpedido = {
  proveedor: {
    nombre: string;
    email: string;
  };
  items: ItemSubpedido[];
};

type PedidoAdmin = {
  _id: string;
  total: number;
  estado: string;
  createdAt: string;
  subpedidos: Subpedido[];
};


ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

export default function DashboardFinanciero() {
  const [pedidos, setPedidos] = useState<PedidoAdmin[]>([]);

  useEffect(() => {
    api("/pedidos/admin")
      .then((data) => setPedidos(data))
      .catch(() => {});
  }, []);

  // -----------------------------
  // MÉTRICAS FINANCIERAS
  // -----------------------------

  // Ventas totales del sistema
  const ventasTotales = pedidos.reduce((acc, p) => acc + p.total, 0);

  // Ticket promedio
  const ticketPromedio = pedidos.length > 0 ? ventasTotales / pedidos.length : 0;

  // Ventas por día
  const ventasPorDia = pedidos.reduce((acc: Record<string, number>, p) => {
  const fecha = new Date(p.createdAt).toLocaleDateString("es-AR");
  acc[fecha] = (acc[fecha] || 0) + p.total;
  return acc;
}, {} as Record<string, number>);


  // Ventas por proveedor
const ventasPorProveedor: Record<string, number> = {};

pedidos.forEach((p) => {
  p.subpedidos?.forEach((sp) => {
    const proveedor = sp.proveedor?.nombre || "Proveedor desconocido";

    const subtotalProveedor = sp.items.reduce(
      (acc, item) => acc + item.subtotal,
      0
    );

    ventasPorProveedor[proveedor] =
      (ventasPorProveedor[proveedor] || 0) + subtotalProveedor;
  });
});

// Ranking de productos
const productosVendidos: Record<string, number> = {};

pedidos.forEach((p) => {
  p.subpedidos?.forEach((sp) => {
    sp.items.forEach((item) => {
      const nombre = item.producto?.nombre || "Producto desconocido";
      productosVendidos[nombre] =
        (productosVendidos[nombre] || 0) + item.cantidad;
    });
  });
});

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Dashboard Financiero</h1>

      {/* TARJETAS FINANCIERAS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-600 text-white p-4 rounded shadow">
          <h2 className="text-xl font-semibold">Ventas Totales</h2>
          <p className="text-3xl mt-2">${ventasTotales.toLocaleString()}</p>
        </div>

        <div className="bg-green-600 text-white p-4 rounded shadow">
          <h2 className="text-xl font-semibold">Ticket Promedio</h2>
          <p className="text-3xl mt-2">${ticketPromedio.toFixed(2)}</p>
        </div>

        <div className="bg-purple-600 text-white p-4 rounded shadow">
          <h2 className="text-xl font-semibold">Cantidad de Pedidos</h2>
          <p className="text-3xl mt-2">{pedidos.length}</p>
        </div>
      </div>

      {/* GRÁFICO: Ventas por proveedor */}
      <div className="bg-white p-4 rounded shadow mb-6">
        <h2 className="text-xl font-bold mb-4">Ventas por proveedor</h2>
        <Bar
          data={{
            labels: Object.keys(ventasPorProveedor),
            datasets: [
              {
                label: "Ventas ($)",
                data: Object.values(ventasPorProveedor),
                backgroundColor: "rgba(54, 162, 235, 0.6)",
              },
            ],
          }}
        />
      </div>

      {/* GRÁFICO: Productos más vendidos */}
      <div className="bg-white p-4 rounded shadow mb-6">
        <h2 className="text-xl font-bold mb-4">Productos más vendidos</h2>
        <Pie
          data={{
            labels: Object.keys(productosVendidos),
            datasets: [
              {
                data: Object.values(productosVendidos),
                backgroundColor: [
                  "#4F46E5",
                  "#10B981",
                  "#F59E0B",
                  "#EF4444",
                  "#3B82F6",
                  "#8B5CF6",
                ],
              },
            ],
          }}
        />
      </div>

      {/* GRÁFICO: Ventas por día */}
      <div className="bg-white p-4 rounded shadow mb-6">
        <h2 className="text-xl font-bold mb-4">Ventas por día</h2>
        <Line
          data={{
            labels: Object.keys(ventasPorDia),
            datasets: [
              {
                label: "Ventas ($)",
                data: Object.values(ventasPorDia),
                borderColor: "#2563EB",
                backgroundColor: "rgba(37, 99, 235, 0.3)",
              },
            ],
          }}
        />
      </div>
    </div>
  );
}
