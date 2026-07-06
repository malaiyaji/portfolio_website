{
  "entities": {
    "Review": {
      "title": "Review",
      "description": "A player feedback or review submitted on the portfolio",
      "type": "object",
      "properties": {
        "playerName": {
          "type": "string",
          "description": "The name of the player submitting the review"
        },
        "message": {
          "type": "string",
          "description": "The review message text"
        },
        "approved": {
          "type": "boolean",
          "description": "Whether the review has been approved by the host for public display"
        },
        "timestamp": {
          "type": "string",
          "format": "date-time",
          "description": "The timestamp of when the review was submitted"
        }
      },
      "required": ["playerName", "message", "approved", "timestamp"]
    }
  },
  "firestore": {
    "reviews/{reviewId}": {
      "schema": "Review",
      "description": "Collection of portfolio reviews"
    }
  }
}
