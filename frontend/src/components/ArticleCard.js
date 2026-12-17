import React from "react";

function ArticleCard({ article }) {

    return (

        <div
            style={{
                background:
                    "var(--bg-surface)",
                borderRadius:
                    "12px",
                overflow:
                    "hidden",
                border:
                    "1px solid var(--border-light)"
            }}
        >

            <img
                src={
                    article.imageUrl ||
                    "https://placehold.co/600x300"
                }
                alt={article.title}
                style={{
                    width: "100%",
                    height: "180px",
                    objectFit:
                        "cover"
                }}
            />

            <div
                style={{
                    padding:
                        "20px"
                }}
            >

                <h3
                    style={{
                        color:
                            "var(--text-primary)"
                    }}
                >
                    {article.title}
                </h3>

                <p
                    style={{
                        color:
                            "var(--text-secondary)",
                        lineHeight:
                            "1.6"
                    }}
                >
                    {article.description}
                </p>

                <p
                    style={{
                        fontSize:
                            "13px",
                        fontWeight:
                            "600"
                    }}
                >
                    {article.source}
                </p>

                <a
                    href={
                        article.url
                    }
                    target="_blank"
                    rel="noreferrer"
                >

                    <button
                        style={{
                            background:
                                "var(--primary-blue)",
                            color:
                                "white",
                            border:
                                "none",
                            padding:
                                "10px 18px",
                            borderRadius:
                                "8px",
                            cursor:
                                "pointer"
                        }}
                    >
                        Read Article
                    </button>

                </a>

            </div>

        </div>

    );
}

export default ArticleCard;