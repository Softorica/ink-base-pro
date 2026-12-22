from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers


class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    termsVersion = serializers.CharField(max_length=32)
    confirmPassword = serializers.CharField(write_only=True, required=False)

    def validate_email(self, value):
        return value.strip().lower()

    def validate(self, attrs):
        confirm = attrs.get("confirmPassword")
        if confirm is not None and confirm != attrs["password"]:
            raise serializers.ValidationError({"confirmPassword": ["Passwords must match."]})
        validate_password(attrs["password"])
        if not attrs.get("termsVersion"):
            raise serializers.ValidationError({"termsVersion": ["Accept the terms to continue."]})
        return attrs


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    rememberMe = serializers.BooleanField(required=False, default=False)

    def validate_email(self, value):
        return value.strip().lower()


class TokenSerializer(serializers.Serializer):
    token = serializers.CharField()


class EmailSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validate_email(self, value):
        return value.strip().lower()


class PasswordResetConfirmSerializer(serializers.Serializer):
    token = serializers.CharField()
    newPassword = serializers.CharField(write_only=True)
    confirmPassword = serializers.CharField(write_only=True, required=False)

    def validate(self, attrs):
        confirm = attrs.get("confirmPassword")
        if confirm is not None and confirm != attrs["newPassword"]:
            raise serializers.ValidationError({"confirmPassword": ["Passwords must match."]})
        validate_password(attrs["newPassword"])
        return attrs


class PasswordChangeSerializer(serializers.Serializer):
    currentPassword = serializers.CharField(write_only=True)
    newPassword = serializers.CharField(write_only=True)

    def validate_newPassword(self, value):
        validate_password(value, self.context["request"].user)
        return value


class MfaVerifySerializer(serializers.Serializer):
    challengeId = serializers.UUIDField()
    code = serializers.CharField()


class MfaSetupConfirmSerializer(serializers.Serializer):
    code = serializers.CharField()
