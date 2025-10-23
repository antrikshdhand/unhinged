# app/management/commands/seed.py
from django.core.management.base import BaseCommand
from django.utils import timezone
import datetime
from faker import Faker
from typing import List
import random
import string

from app.models import (
    User, UserStatus, UserDetails, Gender, Sexuality, Ethnicity, DatingIntentions,
    WAM, DegreeLevel, Faculty, University, Religion,
    Prompt, PromptResponse, ProfilePhoto, Report, ReportReason, CaseStatus, Admin
)


# ------- HELPERS ------- #

def rand_phone_au():
    # 10 digits, starting with 04
    tail = "".join(random.choices(string.digits, k=8))
    return "04" + tail

def au_uni_email(first: str, last: str) -> str:
    # Keep emails unique; append short rand number suffix to match format
    suffix = "".join(random.choices(string.ascii_lowercase + string.digits, k=3))
    return f"{first.lower()}.{last.lower()}{suffix}@uni.sydney.edu.au"

def truncate70(s: str) -> str:
    s = (s or "").strip()
    return s[:70]

# Category/intent-aware answer generator (short, punchy, ≤ 70 chars)
def answer_for_prompt(question: str, fake: Faker) -> str:
    q = question.lower()

    # Student Life
    if "study snack" in q:
        return truncate70(random.choice([
            "Seaweed and miso soup", "Tim Tams in the library", "Sushi from USU",
            "BBQ Shapes + iced latte", "Banana + peanut butter"
        ]))
    if "all-nighter" in q:
        return truncate70(random.choice([
            "Long black till sunrise", "Matcha > coffee, fight me",
            "Yerba mate and a playlist", "Cold brew and panic"
        ]))
    if "campus hack" in q:
        return truncate70(random.choice([
            "Lvl 3 of Fisher is always quieter", "Free microwaves at USU",
            "Walk the Quad to dodge wind", "Book rooms after 9pm, always free"
        ]))
    if "complain" in q or "course" in q:
        return truncate70(random.choice([
            "Signals & Systems humbled me", "Data Structures every. single. time.",
            "Linear Algebra speedrun of pain"
        ]))
    if "share my notes" in q:
        return truncate70(random.choice([
            "You share snacks, I share Anki decks", "Lecture notes for coffee ☕"
        ]))

    # Social & Fun
    if "campus event" in q:
        return truncate70(random.choice([
            "O-Week silent disco", "Eng Soc BBQ", "Hackathon sleepover",
            "USU trivia night"
        ]))
    if "friday night" in q:
        return truncate70(random.choice([
            "Pho with friends then board games", "Karaoke in Chinatown",
            "Climbing gym then bubble tea"
        ]))
    if "recruit" in q or "club" in q or "society" in q:
        return truncate70(random.choice([
            "Eng Soc for free snagz", "DebSoc if you like hot takes",
            "Board Games Soc—no experience needed"
        ]))
    if "undefeated" in q:
        return truncate70(random.choice([
            "Mario Kart on Rainbow Road", "Codenames with bad puns",
            "Table tennis in the common room"
        ]))
    if "karaoke" in q:
        return truncate70(random.choice([
            "Mr Brightside (obviously)", "Love Story—no regrets", "Dancing Queen"
        ]))

    # Personality & Quirks
    if "hill i will die on" in q:
        return truncate70(random.choice([
            "Coriander is elite", "Milk first in tea is chaos", "Tabs > spaces"
        ]))
    if "don't know" in q or "don't know" in q:
        return truncate70(random.choice([
            "I can juggle three apples", "I grew up on a farm", "I play the theremin"
        ]))
    if "love language" in q:
        return truncate70(random.choice([
            "Quality time + snacks", "Acts of service (and memes)", "Words + coffee"
        ]))
    if "weird flex" in q:
        return truncate70(random.choice([
            "I alphabetise my spice rack", "200+ day Duolingo streak"
        ]))
    if "we'll get along" in q or "we'll get along" in q:
        return truncate70(random.choice([
            "If you laugh at dad jokes", "If you quote Brooklyn 99"
        ]))

    # Dating & Connection
    if "win me over" in q:
        return truncate70(random.choice([
            "Walks + bakery stop", "Send me dog pics", "Ask curious questions"
        ]))
    if "i'll fall for you" in q or "i'll fall for you" in q:
        return truncate70(random.choice([
            "If you bring me snacks", "If you love bad puns", "If you're kind to waiters"
        ]))
    if "first date" in q:
        return truncate70(random.choice([
            "Art gallery + gelato", "Sunset walk at Barangaroo", "Mini golf + ramen"
        ]))
    if "three emojis" in q:
        return truncate70(random.choice([
            "🎧☕📚", "🏐🍣😂", "🧗‍♂️🍜🎮", "📷🌊🧋"
        ]))
    if "green flags" in q:
        return truncate70(random.choice([
            "Texting with intention", "Admits when wrong", "Plans the second date"
        ]))

    # Playful & Bold
    if "change my mind" in q:
        return truncate70(random.choice([
            "Pineapple belongs on pizza", "Sydney > Melbourne coffee (sorry)"
        ]))
    if "hot take" in q:
        return truncate70(random.choice([
            "Week 13 should be nap week", "Lecture recordings are fine"
        ]))
    if "chaotic" in q:
        return truncate70(random.choice([
            "Scooted across campus in the rain", "3 clubs in one night"
        ]))
    if "bet you can't" in q:
        return truncate70(random.choice([
            "Beat me at Mario Kart", "Out-meme me", "Guess my degree in 3 tries"
        ]))
    if "settle this" in q:
        return truncate70(random.choice([
            "Dogs vs cats? Dogs. Next question.", "Maccas fries > KFC chips"
        ]))

    # Fallback: concise, friendly sentence
    return truncate70(fake.sentence(nb_words=12))

# ------- ACTUALLY RUN THE SEEDING ------- #

class Command(BaseCommand):
    def add_arguments(self, parser):
        parser.add_argument("--count", type=int, default=25, help="How many users to create")
        parser.add_argument("--reports", type=int, default=20, help="How many fake reports to create")

    def handle(self, *args, **opts):
        fake = Faker()

        statuses: List[UserStatus] = list(UserStatus.objects.all())
        genders = list(Gender.objects.all())
        sexualities = list(Sexuality.objects.all())
        ethnicities = list(Ethnicity.objects.all())
        intentions = list(DatingIntentions.objects.all())
        wams = list(WAM.objects.all())
        degrees = list(DegreeLevel.objects.all())
        faculties = list(Faculty.objects.all())
        universities = list(University.objects.all())
        religions = list(Religion.objects.all())
        prompts = list(Prompt.objects.all())

        created = 0
        for _ in range(opts["count"]):
            first = fake.first_name()
            last = fake.last_name()
            email = au_uni_email(first, last)
            dob = fake.date_of_birth(minimum_age=18, maximum_age=30)

            user = User.objects.create(
                first_name=first,
                last_name=last,
                dob=dob,
                email=email,
                phone=rand_phone_au(),
                status=random.choice(statuses),
                is_active=True,
                last_active=timezone.now(),
            )

            # If you want login for these dummies:
            user.set_password("testpassword123")
            user.save()

            UserDetails.objects.create(
                user=user,
                age=fake.random_int(min=18, max=90),
                height_cm=fake.random_int(min=140, max=200),
                gender=random.choice(genders),
                sexuality=random.choice(sexualities),
                ethnicity=random.choice(ethnicities),
                intentions=random.choice(intentions),
                wam=random.choice(wams),
                drink=random.choice([True, False, None]),
                smoke=random.choice([True, False, None]),
                kids=random.choice([True, False, None]),
                degree_level=random.choice(degrees),
                faculty=random.choice(faculties),
                university=random.choice(universities),
                international_student=random.choice([True, False, None]),
                religion=random.choice(religions),
                updated_at=timezone.now()
            )

            # 6 viewable photos via placeholder CDN (stable & unique by seed)
            for slot in range(1, 7):
                ProfilePhoto.objects.get_or_create(
                    user=user,
                    slot=slot,
                    defaults={
                        "url": f"https://picsum.photos/seed/{user.id.hex}-{slot}/1000/1200",
                        "storage_key": None,  # e.g., f"users/{user.id.hex}/{slot}.jpg" if you adopt S3 later
                    },
                )

            # Exactly 3 prompt responses (slots 1..3); handle if fewer prompts exist
            chosen = random.sample(prompts, k=min(3, len(prompts))) if prompts else []
            for idx, prompt in enumerate(chosen, start=1):
                text = answer_for_prompt(prompt.question, fake)
                PromptResponse.objects.get_or_create(
                    user=user,
                    prompt=prompt,
                    defaults={"response_text": text, "slot": idx},
                )

            created += 1

        # -------- REPORTS -------- #
        reasons = list(ReportReason.objects.all())
        case_statuses = list(CaseStatus.objects.all())
        admins = list(Admin.objects.all())
        users = list(User.objects.all())

        if not reasons or not case_statuses or len(users) < 2:
            self.stdout.write(self.style.WARNING("Not enough data to create reports."))
        else:
            created_reports = 0
            for _ in range(opts["reports"]):
                reporter, reported = random.sample(users, 2)  # ensure different users
                reason = random.choice(reasons)
                case_status = CaseStatus.objects.get(status = "Reported")
                admin = random.choice(admins) if admins and random.random() < 0.7 else None

                Report.objects.create(
                    reporter=reporter,
                    reported=reported,
                    reason=reason,
                    description=fake.sentence(nb_words=10),
                    case_status=case_status,
                    admin=admin,
                    created_at=fake.date_time_between(start_date="-30d", end_date="now", tzinfo=datetime.timezone.utc),
                    resolved_at=fake.date_time_between(start_date="-7d", end_date="now", tzinfo=datetime.timezone.utc),
                )

                created_reports += 1


        # ----------------------------------------------------------

        self.stdout.write(self.style.SUCCESS(f"Seeded {created} users, details, photos, prompts, and reports responses"))
