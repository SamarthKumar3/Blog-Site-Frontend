"use client";

import { useEffect, useState } from "react";
import Card from "@/Utils/Card";

export default function BlogsList({ selectedType }) {
    const [blogs, setBlogs] = useState(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const backendUrl = process.env.NEXT_PUBLIC_backend_url;
        if (!backendUrl) {
            setFailed(true);
            return;
        }

        const controller = new AbortController();
        const endpoint = selectedType === "Trending" ? "trending/new" : "top-blogs";
        const timeout = setTimeout(() => {
            controller.abort();
            setFailed(true);
        }, 10000);

        async function loadArticles() {
            try {
                const response = await fetch(`${backendUrl}/api/blog/${endpoint}`, {
                    signal: controller.signal,
                });
                if (!response.ok) throw new Error("Failed to load articles");
                const articles = await response.json();
                if (!Array.isArray(articles)) throw new Error("Invalid articles response");
                setBlogs(articles);
            } catch {
                if (!controller.signal.aborted) setFailed(true);
            } finally {
                clearTimeout(timeout);
            }
        }

        loadArticles();
        return () => {
            clearTimeout(timeout);
            controller.abort();
        };
    }, [selectedType]);

    if (failed) return <p>Articles are temporarily unavailable.</p>;
    if (!blogs) return <p>Loading articles...</p>;


    return (
        <div className="flex flex-wrap">
            {blogs.length > 0 ? (
                blogs.map((blog) => <Card article={blog} key={blog._id} />)
            ) : (
                <p>No blogs available.</p>
            )}
        </div>
    );
}
