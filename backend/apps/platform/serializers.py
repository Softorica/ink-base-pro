from decimal import Decimal

from rest_framework import serializers

from apps.platform.models import StudioSubscription, SubscriptionPlan
from apps.tenancy.models import Organization


def validate_reason(value):
    reason = value.strip()
    if len(reason) < 3:
        raise serializers.ValidationError("Enter a reason of at least 3 characters.")
    return reason


class StudioStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=[Organization.Status.ACTIVE, Organization.Status.SUSPENDED])
    reason = serializers.CharField(max_length=255)

    def validate_reason(self, value):
        return validate_reason(value)


class PlanWriteSerializer(serializers.Serializer):
    code = serializers.SlugField(max_length=40, required=False)
    name = serializers.CharField(max_length=120, required=False)
    description = serializers.CharField(max_length=255, required=False, allow_blank=True)
    billingInterval = serializers.ChoiceField(choices=SubscriptionPlan.Interval.choices, required=False)
    amount = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=Decimal("0.00"), required=False)
    branchLimit = serializers.IntegerField(min_value=1, required=False, allow_null=True)
    isActive = serializers.BooleanField(required=False)
    reason = serializers.CharField(max_length=255)

    def validate_reason(self, value):
        return validate_reason(value)

    def validate(self, attrs):
        if self.context.get("creating"):
            missing = [field for field in ("code", "name", "billingInterval", "amount") if field not in attrs]
            if missing:
                raise serializers.ValidationError({field: ["This field is required."] for field in missing})
        return attrs


class TrialStartSerializer(serializers.Serializer):
    organizationId = serializers.UUIDField()
    planId = serializers.UUIDField()
    trialEndsAt = serializers.DateTimeField()
    billingEmail = serializers.EmailField(required=False, allow_blank=True)
    reason = serializers.CharField(max_length=255)

    def validate_reason(self, value):
        return validate_reason(value)


class SubscriptionStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=StudioSubscription.Status.choices)
    reason = serializers.CharField(max_length=255)

    def validate_reason(self, value):
        return validate_reason(value)


class TrialPlanChangeSerializer(serializers.Serializer):
    planId = serializers.UUIDField()
    reason = serializers.CharField(max_length=255)

    def validate_reason(self, value):
        return validate_reason(value)
