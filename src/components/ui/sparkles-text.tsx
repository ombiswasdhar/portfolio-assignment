"use client"

import * as React from "react"
import { useEffect, useState, type CSSProperties } from "react"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"

interface Sparkle {
  id: string
  x: string
  y: string
  color: string
  delay: number
  scale: number
  lifespan: number
}

const Sparkle: React.FC<Sparkle> = ({ id, x, y, color, delay, scale }) => {
  return (
    <motion.svg
      key={id}
      className="pointer-events-none absolute z-20"
      initial={{ opacity: 0, left: x, top: y }}
      animate={{
        opacity: [0, 1, 0],
        scale: [0, scale, 0],
        rotate: [75, 120, 150],
      }}
      transition={{ duration: 0.8, repeat: Infinity, delay }}
      width="18"
      height="18"
      viewBox="0 0 21 21"
    >
      <path
        d="M9.82531 0.843845C10.0553 0.215178 10.9446 0.215178 11.1746 0.843845L11.8618 2.72026C12.4006 4.19229 12.3916 6.39157 13.5 7.5C14.6084 8.60843 16.8077 8.59935 18.2797 9.13822L20.1561 9.82534C20.7858 10.0553 20.7858 10.9447 20.1561 11.1747L18.2797 11.8618C16.8077 12.4007 14.6084 12.3916 13.5 13.5C12.3916 14.6084 12.4006 16.8077 11.8618 18.2798L11.1746 20.1562C10.9446 20.7858 10.0553 20.7858 9.82531 20.1562L9.13819 18.2798C8.59932 16.8077 8.60843 14.6084 7.5 13.5C6.39157 12.3916 4.19225 12.4007 2.72023 11.8618L0.843814 11.1747C0.215148 10.9447 0.215148 10.0553 0.843814 9.82534L2.72023 9.13822C4.19225 8.59935 6.39157 8.60843 7.5 7.5C8.60843 6.39157 8.59932 4.19229 9.13819 2.72026L9.82531 0.843845Z"
        fill={color}
      />
    </motion.svg>
  )
}

export interface SparklesTextProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode
  className?: string
  sparklesCount?: number
  layout?: "scatter" | "ring"
  colors?: {
    first: string
    second: string
  }
}

export const SparklesText: React.FC<SparklesTextProps> = ({
  children,
  colors = { first: "#BA1F1F", second: "#FFFFFF" },
  className,
  sparklesCount = 6,
  layout = "scatter",
  ...props
}) => {
  const [sparkles, setSparkles] = useState<Sparkle[]>([])

  useEffect(() => {
    const generateStar = (index: number): Sparkle => {
      let starX: string
      let starY: string
      let scale: number

      if (layout === "ring") {
        // Distribute sparkles around the right/top/bottom arc outside the circular disc edge
        const count = Math.max(1, sparklesCount)
        const baseDeg = -115 + ((index + 0.5) / count) * 230
        const angleRad = ((baseDeg + (Math.random() - 0.5) * 26) * Math.PI) / 180
        const radiusPct = 58 + Math.random() * 20
        const cx = 50 + Math.cos(angleRad) * radiusPct
        const cy = 50 + Math.sin(angleRad) * radiusPct
        starX = `calc(${cx.toFixed(1)}% - 9px)`
        starY = `calc(${cy.toFixed(1)}% - 9px)`
        scale = Math.random() * 0.5 + 0.45
      } else {
        starX = `${Math.random() * 88}%`
        starY = `${Math.random() * 75}%`
        scale = Math.random() * 0.7 + 0.4
      }

      const color = Math.random() > 0.5 ? colors.first : colors.second
      const delay = Math.random() * 1.8
      const lifespan = Math.random() * 10 + 5
      const id = `${index}-${starX}-${starY}-${Math.random()}-${Date.now()}`
      return { id, x: starX, y: starY, color, delay, scale, lifespan }
    }

    const initializeStars = () => {
      const newSparkles = Array.from({ length: sparklesCount }, (_, index) => generateStar(index))
      setSparkles(newSparkles)
    }

    const updateStars = () => {
      setSparkles((currentSparkles) =>
        currentSparkles.map((star, index) => {
          if (star.lifespan <= 0) {
            return generateStar(index)
          } else {
            return { ...star, lifespan: star.lifespan - 0.1 }
          }
        })
      )
    }

    initializeStars()
    const interval = setInterval(updateStars, 120)

    return () => clearInterval(interval)
  }, [colors.first, colors.second, sparklesCount, layout])

  return (
    <span
      className={cn("relative inline-flex items-center justify-center", className)}
      style={
        {
          "--sparkles-first-color": colors.first,
          "--sparkles-second-color": colors.second,
        } as CSSProperties
      }
      {...props}
    >
      <span className="relative inline-block">
        {sparkles.map((sparkle) => (
          <Sparkle key={sparkle.id} {...sparkle} />
        ))}
        {children}
      </span>
    </span>
  )
}

export default SparklesText
