from django.core.management.base import BaseCommand
from django.utils import timezone
from faker import Faker
import random
import string

from app.models import (
    User, UserStatus, UserDetails, Gender, Sexuality, Ethnicity, DatingIntentions,
    WAM, DegreeLevel, Faculty, University, Religion
)

def rand_phone_au():
    # 10 digits, starting with 04
    tail = "".join(random.choices(string.digits, k=8))
    return "04" + tail

class Command(BaseCommand):
    help = "Seed the database with dummy users and their details."

    def add_arguments(self, parser):
        parser.add_argument("--count", type=int, default=25, help="How many users to create")

    def handle(self, *args, **opts):
        fake = Faker()

        statuses = list(UserStatus.objects.all())
        genders = list(Gender.objects.all())
        sexualities = list(Sexuality.objects.all())
        ethnicities = list(Ethnicity.objects.all())
        intentions = list(DatingIntentions.objects.all())
        wams = list(WAM.objects.all())
        degrees = list(DegreeLevel.objects.all())
        faculties = list(Faculty.objects.all())
        universities = list(University.objects.all())
        religions = list(Religion.objects.all())

        created = 0
        for _ in range(opts["count"]):
            first = fake.first_name()
            last = fake.last_name()
            # Keep emails unique; let Faker generate and append a random int
            email = f"{first.lower()}.{last.lower()}@uni.sydney.edu.au"

            dob = fake.date_of_birth(minimum_age=18, maximum_age=90)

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
                height_cm=fake.random_int(min=150, max=200),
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
            created += 1

        self.stdout.write(self.style.SUCCESS(f"Seeded {created} users + details"))
