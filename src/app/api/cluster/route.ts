
import { pipeline } from "@xenova/transformers";
import { kmeans } from "ml-kmeans";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

// Reuse the model between warm serverless invocations
let extractorPromise: Promise<any> | null = null;

async function getExtractor() {
  if (!extractorPromise) {
    extractorPromise = pipeline(
      "feature-extraction",
      "Xenova/all-MiniLM-L6-v2"
    ).catch((error) => {
      extractorPromise = null;
      throw error;
    });
  }

  return extractorPromise;
}

export async function POST(req: NextRequest) {
  try {
    const { sentences } = await req.json();

    if (!Array.isArray(sentences) || sentences.length === 0) {
      return NextResponse.json(
        { error: "No sentences provided" },
        { status: 400 }
      );
    }

    const validSentences = sentences.filter(
      (sentence): sentence is string =>
        typeof sentence === "string" && sentence.trim().length > 0
    );

    if (validSentences.length === 0) {
      return NextResponse.json(
        { error: "No valid sentences" },
        { status: 400 }
      );
    }

    if (validSentences.length === 1) {
      return NextResponse.json({
        clusters: { 0: validSentences },
      });
    }

    console.log("Loading embedding model...");

    const extractor = await getExtractor();

    console.log("Generating embeddings...");

    const embeddings: number[][] = [];

    for (const sentence of validSentences) {
      const output = await extractor(sentence, {
        pooling: "mean",
        normalize: true,
      });

      embeddings.push(Array.from(output.data as Float32Array));
    }

    const clusterCount = Math.min(10, validSentences.length);

    const result = kmeans(embeddings, clusterCount, {
      initialization: "kmeans++",
    });

    const grouped: Record<number, string[]> = {};

    validSentences.forEach((sentence, index) => {
      const clusterId = result.clusters[index];

      if (!grouped[clusterId]) {
        grouped[clusterId] = [];
      }

      grouped[clusterId].push(sentence);
    });

    return NextResponse.json({
      clusters: grouped,
    });

  } catch (error) {
    console.error("CLUSTER API ERROR:", error);

    return NextResponse.json(
      { error: "Feedback clustering failed" },
      { status: 500 }
    );
  }
}
