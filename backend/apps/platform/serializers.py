from decimal import Decimal

from rest_framework import serializers

from apps.platform.models import (
    PlatformIncident,
    RecoveryChecklistItem,
    StudioSubscription,
    SubscriptionPlan,
    SupportFlag,
    SupportTicket,
)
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


class SupportTicketCreateSerializer(serializers.Serializer):
    organizationId = serializers.UUIDField(required=False, allow_null=True)
    subject = serializers.CharField(max_length=180)
    details = serializers.CharField(required=False, allow_blank=True)
    reason = serializers.CharField(max_length=255)

    def validate_reason(self, value):
        return validate_reason(value)


class SupportTicketUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=SupportTicket.Status.choices)
    reason = serializers.CharField(max_length=255)

    def validate_reason(self, value):
        return validate_reason(value)


class SupportFlagCreateSerializer(serializers.Serializer):
    organizationId = serializers.UUIDField()
    label = serializers.CharField(max_length=120)
    details = serializers.CharField(required=False, allow_blank=True)
    severity = serializers.ChoiceField(choices=SupportFlag.Severity.choices)
    reason = serializers.CharField(max_length=255)

    def validate_reason(self, value):
        return validate_reason(value)


class SupportFlagClearSerializer(serializers.Serializer):
    reason = serializers.CharField(max_length=255)

    def validate_reason(self, value):
        return validate_reason(value)


class ImpersonationStartSerializer(serializers.Serializer):
    organizationId = serializers.UUIDField()
    userId = serializers.UUIDField()
    reason = serializers.CharField(max_length=255)
    confirmed = serializers.BooleanField()

    def validate_reason(self, value):
        return validate_reason(value)


class IncidentCreateSerializer(serializers.Serializer):
    organizationId = serializers.UUIDField(required=False, allow_null=True)
    title = serializers.CharField(max_length=180)
    details = serializers.CharField(required=False, allow_blank=True)
    category = serializers.ChoiceField(choices=PlatformIncident.Category.choices)
    severity = serializers.ChoiceField(choices=PlatformIncident.Severity.choices)
    reason = serializers.CharField(max_length=255)

    def validate_reason(self, value):
        return validate_reason(value)


class IncidentUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=PlatformIncident.Status.choices)
    reason = serializers.CharField(max_length=255)

    def validate_reason(self, value):
        return validate_reason(value)


class RecoveryUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=RecoveryChecklistItem.Status.choices)
    reason = serializers.CharField(max_length=255)

    def validate_reason(self, value):
        return validate_reason(value)


class FeatureFlagUpdateSerializer(serializers.Serializer):
    enabled = serializers.BooleanField()
    reason = serializers.CharField(max_length=255)

    def validate_reason(self, value):
        return validate_reason(value)


class ImpersonationEndSerializer(serializers.Serializer):
    reason = serializers.CharField(max_length=255, required=False, allow_blank=True)

    def validate_reason(self, value):
        if not value:
            return "Support session ended."
        return validate_reason(value)
