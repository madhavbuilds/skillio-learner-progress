from fastapi import FastAPI

from app.routers import learners

app = FastAPI(
    title="Skillio Learner Progress API",
    version="0.1.0",
)

app.include_router(learners.router, prefix="/api")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
