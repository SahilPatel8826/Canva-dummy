"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { X, ChevronRight, ChevronLeft, MousePointer, Type, Move, ImageIcon } from "lucide-react"

interface TourStep {
  target: string
  title: string
  description: string
  icon: React.ReactNode
  position: "top" | "bottom" | "left" | "right"
}

const tourSteps: TourStep[] = [
  {
    target: "canvas",
    title: "Your Canvas",
    description:
      "This is where your design lives. Click any element to select it, or double-click text to edit it directly.",
    icon: <MousePointer className="h-5 w-5" />,
    position: "left",
  },
  {
    target: "elements-list",
    title: "Elements List",
    description:
      "See all elements in your design here. Click any item to select it on the canvas. Drag to reorder layers.",
    icon: <Type className="h-5 w-5" />,
    position: "right",
  },
  {
    target: "properties",
    title: "Edit Properties",
    description: "When you select an element, its properties appear here. Change colors, fonts, sizes, and more.",
    icon: <Move className="h-5 w-5" />,
    position: "left",
  },
  {
    target: "quick-actions",
    title: "Quick Actions",
    description: "Use these buttons to quickly edit text or replace images without hunting through menus.",
    icon: <ImageIcon className="h-5 w-5" />,
    position: "bottom",
  },
]

export function OnboardingTour({ onComplete }: { onComplete: () => void }) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const hasSeenTour = localStorage.getItem("template-editor-tour-completed")
    if (hasSeenTour) {
      setIsVisible(false)
      onComplete()
    }
  }, [onComplete])

  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      handleComplete()
    }
  }

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleComplete = () => {
    localStorage.setItem("template-editor-tour-completed", "true")
    setIsVisible(false)
    onComplete()
  }

  const handleSkip = () => {
    handleComplete()
  }

  if (!isVisible) return null

  const step = tourSteps[currentStep]

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm" />

      {/* Tour Modal */}
      <div className="fixed inset-0 z-[101] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-card border border-border shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                {step.icon}
              </div>
              <span className="text-sm font-medium text-muted-foreground">
                Step {currentStep + 1} of {tourSteps.length}
              </span>
            </div>
            <Button variant="ghost" size="icon" onClick={handleSkip} className="h-8 w-8">
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Content */}
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-2">{step.title}</h2>
            <p className="text-muted-foreground leading-relaxed">{step.description}</p>
          </div>

          {/* Progress Dots */}
          <div className="flex justify-center gap-2 pb-4">
            {tourSteps.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentStep(index)}
                className={`h-2 rounded-full transition-all ${
                  index === currentStep ? "w-6 bg-primary" : "w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"
                }`}
              />
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between p-4 border-t border-border bg-secondary/30">
            <Button variant="ghost" onClick={handleSkip} className="text-muted-foreground">
              Skip tour
            </Button>
            <div className="flex items-center gap-2">
              {currentStep > 0 && (
                <Button variant="outline" onClick={handlePrev} className="gap-1 bg-transparent">
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </Button>
              )}
              <Button onClick={handleNext} className="gap-1">
                {currentStep === tourSteps.length - 1 ? "Get Started" : "Next"}
                {currentStep < tourSteps.length - 1 && <ChevronRight className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
