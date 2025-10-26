import asyncio

# Simulated sources
SIMULATED_EMAILS = [
    "Meeting tomorrow at 10 AM. Please prepare the slides.",
    "Your invoice for last month is attached. Kindly review and confirm.",
    "Reminder: Submit your quarterly report by Friday."
]

SIMULATED_TABS = [
    "Python tutorial on FastAPI: Learn async APIs.",
    "AI research paper on cognitive companions.",
    "Latest news on tech startups in India."
]

SIMULATED_SLACK_MESSAGES = [
    "Can you review my PR today?",
    "Team lunch at 1 PM!",
    "Please update the documentation for the new API."
]

async def fetch_emails():
    await asyncio.sleep(0.1)  # simulate network delay
    return SIMULATED_EMAILS

async def fetch_tabs():
    await asyncio.sleep(0.1)
    return SIMULATED_TABS

async def fetch_slack_messages():
    await asyncio.sleep(0.1)
    return SIMULATED_SLACK_MESSAGES

async def fetch_all_sources():
    emails, tabs, slack = await asyncio.gather(
        fetch_emails(),
        fetch_tabs(),
        fetch_slack_messages()
    )
    combined = emails + tabs + slack
    return combined
