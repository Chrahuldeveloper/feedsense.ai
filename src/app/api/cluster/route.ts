import { pipeline } from '@xenova/transformers';
import { kmeans } from 'ml-kmeans';
import { NextResponse, NextRequest } from 'next/server';

export async function POST(req: NextRequest) {

    const { sentences } = await req.json();

    const extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');

    const embeddings = []

    for (const sentence of sentences) {
        const output = await extractor(sentence, { pooling: 'mean', normalize: true });
        embeddings.push(Array.from(output.data));

    }
    const result = kmeans(embeddings, 10, {
        initialization: 'kmeans++',
    });

    const grouped = sentences.reduce((acc: any, sentence: any, idx: any) => {
        const clusterId = result.clusters[idx];
        if (!acc[clusterId]) acc[clusterId] = [];
        acc[clusterId].push(sentence);
        return acc;
    }, {});

    return NextResponse.json({ clusters: grouped });


}