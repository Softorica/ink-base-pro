from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response


class StandardPagination(PageNumberPagination):
    page_size_query_param = "page_size"
    max_page_size = 100

    def get_paginated_response(self, data):
        request = self.request
        return Response(
            {
                "data": data,
                "pagination": {
                    "page": self.page.number,
                    "pageSize": self.get_page_size(request),
                    "total": self.page.paginator.count,
                    "totalPages": self.page.paginator.num_pages,
                },
                "requestId": getattr(request, "request_id", None),
            }
        )
