from pydantic import BaseModel, Field


class GeneratedProductDraft(BaseModel):
    title: str = Field(description="Concise English product title.")
    title_native: str = Field(description="Product title in the artisan's language and script.")
    category: str = Field(description="Most suitable craft or product category.")
    materials: list[str] = Field(description="Materials explicitly mentioned or clearly visible.")
    description: str = Field(description="Professional, factual product description.")
    craft_story: str = Field(description="Craft story grounded only in the artisan's transcript.")
    technique: str = Field(description="Technique explicitly mentioned or clearly visible, else empty.")
    dimensions: str = Field(description="Dimensions if provided, else empty.")
    care_instructions: str = Field(description="Care instructions only when supported, else empty.")


class ProductDraft(GeneratedProductDraft):
    transcript: str
    detected_language: str | None = None
