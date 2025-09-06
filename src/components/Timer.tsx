"use client";

import { useState, useEffect, useCallback } from "react";
import { Play, Square, Timer as TimerIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { calculateBillableAmount } from "@/ai/flows/calculate-billable-amount";

export function Timer() {
  const [isActive, setIsActive] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [hourlyRate, setHourlyRate] = useState("150");
  const [billableAmount, setBillableAmount] = useState<number | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive) {
      interval = setInterval(() => {
        setSeconds((seconds) => seconds + 1);
      }, 1000);
    } else if (!isActive && seconds !== 0) {
      if (interval) {
        clearInterval(interval);
      }
    }
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isActive, seconds]);

  const handleToggleTimer = useCallback(async () => {
    if (isActive) {
      // Stopping the timer
      setIsActive(false);
      setIsCalculating(true);
      try {
        const rate = parseFloat(hourlyRate);
        if (isNaN(rate) || rate <= 0) {
          toast({
            variant: "destructive",
            title: "Invalid Hourly Rate",
            description: "Please enter a valid positive number for the hourly rate.",
          });
          setIsCalculating(false);
          return;
        }
        const result = await calculateBillableAmount({
          hourlyRate: rate,
          timeElapsedSeconds: seconds,
        });
        setBillableAmount(result.billableAmount);
      } catch (error) {
        console.error("Error calculating billable amount:", error);
        toast({
          variant: "destructive",
          title: "Calculation Error",
          description: "Could not calculate the billable amount. Please try again.",
        });
        setBillableAmount(null);
      } finally {
        setIsCalculating(false);
      }
    } else {
      // Starting the timer
      setSeconds(0);
      setBillableAmount(null);
      setIsActive(true);
    }
  }, [isActive, hourlyRate, seconds, toast]);

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
      2,
      "0"
    )}:${String(secs).padStart(2, "0")}`;
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-background p-4 font-body">
      <Card className="w-full max-w-sm text-center p-6 md:p-8 shadow-xl border">
        <CardHeader>
          <div className="flex justify-center items-center gap-3 mb-2">
            <TimerIcon className="h-8 w-8 text-primary" />
            <CardTitle className="text-3xl font-headline tracking-tight">
              Fleeting Time
            </CardTitle>
          </div>
          <CardDescription>
            A session-only billable hours timer.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div
            className={`text-6xl font-mono font-bold text-foreground transition-opacity ${
              isActive ? "animate-pulse" : ""
            }`}
            aria-live="polite"
            aria-atomic="true"
          >
            {formatTime(seconds)}
          </div>
          <div className="space-y-2 text-left">
            <Label htmlFor="hourly-rate" className="font-medium">Hourly Rate ($)</Label>
            <Input
              id="hourly-rate"
              type="number"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(e.target.value)}
              placeholder="e.g., 150"
              disabled={isActive}
              className="text-center text-lg"
            />
          </div>
          <Button onClick={handleToggleTimer} size="lg" className="w-full text-lg py-6">
            {isActive ? (
              <Square className="mr-2 h-5 w-5 fill-current" />
            ) : (
              <Play className="mr-2 h-5 w-5 fill-current" />
            )}
            {isActive ? "Stop" : "Start"} Timer
          </Button>
        </CardContent>
        {(isCalculating || billableAmount !== null) && (
          <CardFooter className="flex-col gap-2 mt-4 pt-6 border-t">
            <h3 className="text-lg font-semibold text-muted-foreground">
              Billable Amount
            </h3>
            {isCalculating ? (
              <Skeleton className="h-10 w-3/4 rounded-md" />
            ) : (
              <p className="text-4xl font-bold text-accent">
                ${billableAmount?.toFixed(2)}
              </p>
            )}
          </CardFooter>
        )}
      </Card>
    </main>
  );
}
