from rest_framework import serializers

from apps.tenancy.models import Organization


class OrganizationCreateSerializer(serializers.Serializer):
    type = serializers.ChoiceField(choices=Organization.OwnerType.choices)
    legalName = serializers.CharField(max_length=180)
    displayName = serializers.CharField(max_length=180)


class OrganizationSwitchSerializer(serializers.Serializer):
    organizationId = serializers.UUIDField()


class BranchCreateSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=150)
    timezone = serializers.CharField(max_length=64)
    address = serializers.JSONField(required=False)
    hours = serializers.JSONField(required=False)
