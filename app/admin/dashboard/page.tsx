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

// Registrar componentes de Chart.js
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

type Subpedido = {
  _id: string;
  proveedor: string;
  estado: string;
};

type Pedido = {
  _id: string;
  estado: string;
  createdAt: string;
  subpedidos: Subpedido[];
};

export default function DashboardAdmin() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);

  useEffect(() => {
    api("/pedidos")
      .then((data: Pedido[]) => setPedidos(data))
      .catch(() => {});
  }, []);

  // Métricas
  const totalPedidos = pedidos.length;

  const porEstado: Record<string, number> = pedidos.reduce(
    (acc, p) => {
      acc[p.estado] = (acc[p.estado] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const subpedidosPorProveedor: Record<string, number> = pedidos
    .flatMap((p) => p.subpedidos)
    .reduce(
      (acc, s) => {
        acc[s.proveedor] = (acc[s.proveedor] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

  // Pedidos por día (para gráfico de líneas)
  const pedidosPorDia: Record<string, number> = pedidos.reduce(
    (acc, p) => {
      const fecha = new Date(p.createdAt).toLocaleDateString("es-AR");
      acc[fecha] = (acc[fecha] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Dashboard del administrador</h1>

      {/* Tarjetas principales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-600 text-white p-4 rounded shadow">
          <h2 className="text-xl font-semibold">Total de pedidos</h2>
          <p className="text-3xl mt-2">{totalPedidos}</p>
        </div>

        <div className="bg-green-600 text-white p-4 rounded shadow">
          <h2 className="text-xl font-semibold">Estados</h2>
          <ul className="mt-2">
            {Object.entries(porEstado).map(([estado, cantidad]) => (
              <li key={estado}>
                {estado}: <strong>{cantidad}</strong>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-purple-600 text-white p-4 rounded shadow">
          <h2 className="text-xl font-semibold">Subpedidos por proveedor</h2>
          <ul className="mt-2">
            {Object.entries(subpedidosPorProveedor).map(
              ([proveedor, cantidad]) => (
                <li key={proveedor}>
                  {proveedor}: <strong>{cantidad}</strong>
                </li>
              )
            )}
          </ul>
        </div>
      </div>

      {/* Gráfico de barras */}
      <div className="bg-white p-4 rounded shadow mb-6">
        <h2 className="text-xl font-bold mb-4">Pedidos por estado</h2>
        <Bar
          data={{
            labels: Object.keys(porEstado),
            datasets: [
              {
                label: "Cantidad",
                data: Object.values(porEstado),
                backgroundColor: "rgba(54, 162, 235, 0.6)",
              },
            ],
          }}
        />
      </div>

      {/* Gráfico de torta */}
      <div className="bg-white p-4 rounded shadow mb-6">
        <h2 className="text-xl font-bold mb-4">Subpedidos por proveedor</h2>
        <Pie
          data={{
            labels: Object.keys(subpedidosPorProveedor),
            datasets: [
              {
                data: Object.values(subpedidosPorProveedor),
                backgroundColor: [
                  "#4F46E5",
                  "#10B981",
                  "#F59E0B",
                  "#EF4444",
                  "#3B82F6",
                ],
              },
            ],
          }}
        />
      </div>

      {/* Gráfico de líneas */}
      <div className="bg-white p-4 rounded shadow mb-6">
        <h2 className="text-xl font-bold mb-4">Pedidos por día</h2>
        <Line
          data={{
            labels: Object.keys(pedidosPorDia),
            datasets: [
              {
                label: "Pedidos",
                data: Object.values(pedidosPorDia),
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
