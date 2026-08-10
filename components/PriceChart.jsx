"use client";

import { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import { useTheme } from "next-themes";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { getPriceHistory } from "@/app/action";
import { Loader2 } from "lucide-react";
import { tr } from "zod/v4/locales";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function PriceChart({ productId , currency = "INR" }) {
    const { theme } = useTheme(); // Hook to get current theme
    const [chartData, setChartData] = useState(null);
    const [loading, setLoading] = useState(true);

    const isDark = theme === 'dark';

    useEffect(() => {
        async function loadData() {
        try {
            const history = await getPriceHistory(productId);

            if (!Array.isArray(history) || history.length === 0) {
            setChartData(null);
            return;
            }

            // Sort data by date
            const sortedData = history.sort(
            (a, b) => new Date(a.scraped_at) - new Date(b.scraped_at)
            );

            // Prepare data for Chart.js
            const labels = sortedData.map((item) =>
            new Date(item.scraped_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
            })
            );

            const prices = sortedData.map((item) => item.price);

            setChartData({
            labels,
            datasets: [
                {
                label: "Price",
                data: prices,
                borderColor: "#10b981", // Emerald-500
                backgroundColor: "rgba(16, 185, 129, 0.1)", // Light green fill
                borderWidth: 2,
                pointBackgroundColor: "#fff",
                pointBorderColor: "#10b981",
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 7, // Bigger dot on hover
                fill: true, // Fill area under line
                tension: 0.2, // Smooth curves (0 for straight lines)
                },
            ],
            });
        } finally {
            setLoading(false);
        }
        }

        loadData();
    }, [productId, isDark]); // Re-render chart when theme changes

    const formatCurrency = (value) => {
        return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency, 
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
        }).format(value);
    };

    // Chart Options (Styling)
    const options = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            mode: 'index',
            intersect: false,
        },
        plugins: {
        legend: {
            display: false,
        },
        tooltip: {
            backgroundColor: isDark ? "#27272a" : "#fff", // Zinc-800 vs White
            titleColor: isDark ? "#e4e4e7" : "#374151", // Zinc-200 vs Gray-700
            bodyColor: "#10b981",
            bodyFont: {
                weight: "bold",
                size: 17,
            },
            borderColor: isDark ? "#3f3f46" : "#e5e7eb", // Zinc-700 vs Gray-200
            borderWidth: 1,
            padding: 10,
            displayColors: false,
            callbacks: {
            label: function (context) {
                return ` ${formatCurrency(context.parsed.y)} `;
            },
            },
        },
        
        },
        scales: {
        x: {
            grid: {
                display: true, // Enable grid so we can see ticks
                drawOnChartArea: isDark ? true : false, // Hide vertical lines inside chart (keeps it clean)
                drawTicks: true, // Show the little ticks on the axis
                color: isDark ? "#4f4f46" : "#e5e7eb", // Zinc-700 vs Gray-200 (Visible color)
            },
            ticks: {
                color: isDark ? "#a1a1aa" : "#9ca3af", // Zinc-400 vs Gray-400
            },
        },
        y: {
            grid: {
            borderDash: [5, 5],
            color: isDark ? "#3f3f46" : "#f3f4f6", // Zinc-700 vs Gray-100
            },
            ticks: {
                color: isDark ? "#a1a1aa" : "#9ca3af",
                callback: function (value) {
                    return formatCurrency(value);
            },
            },
        },
        },
    };

    if (loading) {
        return (
        <div className="flex w-full items-center justify-center rounded-xl border border-dashed border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-gray-500 dark:text-zinc-400">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Loading Chart...
        </div>
        );
    }

    if (!chartData) {
        return (
        <div className="flex w-full items-center justify-center rounded-xl border border-dashed border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-sm text-gray-400 dark:text-zinc-500">
            No price history available yet.
        </div>
        );
    }

    return (
        <div className="w-full rounded-xl border border-gray-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 shadow-sm cursor-pointer">
        <h4 className="mb-6 text-lg font-bold text-gray-800 dark:text-zinc-100">Price History</h4>
        <div className="h-64 w-full">
            <Line data={chartData} options={options} />
        </div>
        </div>
    );
}