"use client";

import { useState, useCallback, useEffect } from "react";
import { Slider } from "@/components/ui/slider";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Info } from "lucide-react";
import { fetchNEODataAction, type AsteroidData } from "@/lib/nasa-neo-actions";

interface ScenarioSetupProps {
  onSimulate: (data: any) => void;
}

export default function ScenarioSetup({ onSimulate }: ScenarioSetupProps) {
  const [asteroidSize, setAsteroidSize] = useState(100);
  const [velocity, setVelocity] = useState(20);
  const [impactAngle, setImpactAngle] = useState(45);
  const [latitude, setLatitude] = useState(0);
  const [longitude, setLongitude] = useState(0);
  const [gameMode, setGameMode] = useState(false);
  const [nasaAsteroids, setNasaAsteroids] = useState<AsteroidData[]>([]);
  const [selectedNasaAsteroid, setSelectedNasaAsteroid] =
    useState<AsteroidData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadNasaData = async () => {
      setLoading(true);
      const today = new Date();
      const startDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      const formatDate = (date: Date) => date.toISOString().split("T")[0];

      const data = await fetchNEODataAction(
        formatDate(startDate),
        formatDate(today)
      );
      setNasaAsteroids(data.slice(0, 10));
      setLoading(false);
    };

    loadNasaData();
  }, []);

  const calculateImpactEnergy = useCallback(() => {
    const radius = asteroidSize / 2;
    const volume = (4 / 3) * Math.PI * Math.pow(radius, 3);
    const mass = volume * 2700;
    const energyJoules = 0.5 * mass * Math.pow(velocity * 1000, 2);
    const energyMegatons = energyJoules / 4.184e15;
    return energyMegatons;
  }, [asteroidSize, velocity]);

  const handleSelectNasaAsteroid = (asteroid: AsteroidData) => {
    setSelectedNasaAsteroid(asteroid);

    const diameterKm = asteroid.diameter?.kilometers
      ? (asteroid.diameter.kilometers.estimated_diameter_max +
          asteroid.diameter.kilometers.estimated_diameter_min) /
        2
      : 0;

    setAsteroidSize(Math.min(diameterKm * 1000, 10000));

    if (
      asteroid.close_approach_data?.[0]?.relative_velocity
        ?.kilometers_per_second
    ) {
      setVelocity(
        Math.min(
          asteroid.close_approach_data[0].relative_velocity
            .kilometers_per_second,
          30
        )
      );
    }
  };

  const handleSimulate = () => {
    const data = {
      asteroidSize,
      velocity,
      impactAngle,
      latitude,
      longitude,
      impactEnergy: calculateImpactEnergy(),
      gameMode,
      timestamp: new Date().toISOString(),
      nasaAsteroid: selectedNasaAsteroid?.name,
    };
    onSimulate(data);
  };

  const impactEnergy = calculateImpactEnergy();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-white mb-2">Scenario Setup</h1>
        <p className="text-slate-400 mb-8">
          Configure asteroid parameters and impact location
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* NASA Asteroids */}
          <div className="lg:col-span-1">
            <Card className="bg-slate-800 border-slate-700 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">
                Real NASA Data
              </h3>
              {loading ? (
                <p className="text-slate-400 text-sm">Loading asteroids...</p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {nasaAsteroids.map((asteroid) => (
                    <button
                      key={asteroid.id}
                      onClick={() => handleSelectNasaAsteroid(asteroid)}
                      className={`w-full text-left p-2 rounded text-sm transition-colors ${
                        selectedNasaAsteroid?.id === asteroid.id
                          ? "bg-cyan-900 border border-cyan-400"
                          : "bg-slate-700 hover:bg-slate-600 border border-slate-600"
                      }`}
                    >
                      <div className="font-semibold text-slate-100 truncate">
                        {asteroid.name}
                      </div>
                      <div className="text-xs text-slate-400">
                        {asteroid.diameter?.kilometers
                          ? (
                              (asteroid.diameter.kilometers
                                .estimated_diameter_max +
                                asteroid.diameter.kilometers
                                  .estimated_diameter_min) /
                              2
                            ).toFixed(2)
                          : "N/A"}{" "}
                        km
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Controls */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-slate-800 border-slate-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <label className="text-lg font-semibold text-white">
                  Asteroid Size
                </label>
                <span className="text-2xl font-bold text-cyan-400">
                  {asteroidSize}m
                </span>
              </div>
              <Slider
                value={[asteroidSize]}
                onValueChange={(val) => setAsteroidSize(val[0])}
                min={10}
                max={10000}
                step={10}
                className="w-full"
              />
              <p className="text-sm text-slate-400 mt-2">Range: 10m - 10km</p>
            </Card>

            <Card className="bg-slate-800 border-slate-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <label className="text-lg font-semibold text-white">
                  Impact Velocity
                </label>
                <span className="text-2xl font-bold text-orange-400">
                  {velocity} km/s
                </span>
              </div>
              <Slider
                value={[velocity]}
                onValueChange={(val) => setVelocity(val[0])}
                min={10}
                max={30}
                step={0.5}
                className="w-full"
              />
              <p className="text-sm text-slate-400 mt-2">Range: 10 - 30 km/s</p>
            </Card>

            <Card className="bg-slate-800 border-slate-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <label className="text-lg font-semibold text-white">
                  Impact Angle
                </label>
                <span className="text-2xl font-bold text-cyan-400">
                  {impactAngle}°
                </span>
              </div>
              <Slider
                value={[impactAngle]}
                onValueChange={(val) => setImpactAngle(val[0])}
                min={0}
                max={90}
                step={5}
                className="w-full"
              />
              <p className="text-sm text-slate-400 mt-2">
                0° = Grazing, 90° = Direct
              </p>
            </Card>

            <Card className="bg-slate-800 border-slate-700 p-6">
              <h3 className="text-lg font-semibold text-white mb-4">
                Impact Location
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-2">
                    Latitude
                  </label>
                  <input
                    type="number"
                    value={latitude}
                    onChange={(e) =>
                      setLatitude(Number.parseFloat(e.target.value))
                    }
                    min={-90}
                    max={90}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-2">
                    Longitude
                  </label>
                  <input
                    type="number"
                    value={longitude}
                    onChange={(e) =>
                      setLongitude(Number.parseFloat(e.target.value))
                    }
                    min={-180}
                    max={180}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-white"
                  />
                </div>
              </div>
            </Card>

            <Card className="bg-slate-800 border-slate-700 p-6">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={gameMode}
                  onChange={(e) => setGameMode(e.target.checked)}
                  className="w-5 h-5 rounded"
                />
                <span className="text-white font-semibold">
                  Defend Earth Mode (Challenge)
                </span>
              </label>
              <p className="text-sm text-slate-400 mt-2">
                Complete challenges to earn points
              </p>
            </Card>
          </div>

          {/* Summary */}
          <div className="space-y-6">
            <Card className="bg-gradient-to-br from-cyan-400/10 to-orange-400/10 border-cyan-400/30 p-6">
              <h3 className="text-lg font-bold text-white mb-4">
                Impact Summary
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-slate-400">Impact Energy</p>
                  <p className="text-2xl font-bold text-cyan-400">
                    {impactEnergy.toFixed(2)} MT
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Megatons TNT equivalent
                  </p>
                </div>
                <div className="border-t border-slate-700 pt-3">
                  <p className="text-sm text-slate-400">Asteroid Mass</p>
                  <p className="text-lg font-bold text-orange-400">
                    {(
                      (((Math.pow(asteroidSize / 2, 3) * 2700 * 4) / 3) *
                        Math.PI) /
                      1e12
                    ).toFixed(2)}{" "}
                    Gt
                  </p>
                </div>
                <div className="border-t border-slate-700 pt-3">
                  <p className="text-sm text-slate-400">
                    Crater Diameter (est.)
                  </p>
                  <p className="text-lg font-bold text-cyan-400">
                    {(asteroidSize * 0.1).toFixed(0)}m
                  </p>
                </div>
              </div>
            </Card>

            <Card className="bg-slate-800 border-slate-700 p-4">
              <div className="flex gap-3">
                <Info className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-white mb-1">
                    Scientific Note
                  </p>
                  <p className="text-xs text-slate-400">
                    Using real NASA NEO data. Calculations use simplified
                    physics for educational purposes.
                  </p>
                </div>
              </div>
            </Card>

            <Button
              onClick={handleSimulate}
              className="w-full bg-cyan-400 hover:bg-cyan-500 text-slate-950 font-bold py-3 rounded-lg"
            >
              Run Simulation
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
