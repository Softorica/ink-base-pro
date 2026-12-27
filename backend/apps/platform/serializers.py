from rest_framework import serializers

from apps.tenancy.models import Organization


class StudioStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=[Organization.Status.ACTIVE, Organization.Status.SUSPENDED])
    reason = serializers.CharField(max_length=255)

    def validate_reason(self, value):
        reason = value.strip()
        if len(reason) < 3:
            raise serializers.ValidationError("Enter a reason of at least 3 characters.")
        return reason
