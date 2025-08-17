from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Book
from .serializer import BookSerializer#BookSerializer data को JSON में बदलने या 
#JSON से model में लाने का काम करता है।
from django.contrib.auth.models import User

# Create your views here.
@api_view(['GET'])
def get_books(request):
    books=Book.objects.all()#Book.objects.all() → database से सभी किताबों का data लेता है।
    serializedData = BookSerializer(books,many=True).data#BookSerializer(..., many=True) → multiple books को JSON format में convert करता है।
    return Response(serializedData)#फिर Response में वो JSON data वापस भेज देता है।

@api_view(['POST'])
def create_book(request):
    data = request.data#request.data → client से आया हुआ JSON data लेता है।
    serializer = BookSerializer(data=data)#BookSerializer(data=data) → data को validate और model format में convert करता है।
    if serializer.is_valid():#अगर data सही है (is_valid()), तो .save() करके database में store करता है और 201 Created status देता है।
        serializer.save()
        return Response(serializer.data,status=status.HTTP_201_CREATED)
    return Response(serializer.errors,status=status.HTTP_400_BAD_REQUEST)#अगर गलत है, तो errors के साथ 400 Bad Request return करता है।

@api_view(['PUT','DELETE'])
def book_detail(request,pk):
    try:
        book = Book.objects.get(pk=pk)#सबसे पहले, pk (primary key / id) से book को database से ढूंढता है।
    except Book.DoesNotExist:
        return Response(status=status.HTTP_404_NOT_FOUND)#अगर नहीं मिली, तो 404 Not Found देता है।
    
    if request.method == 'DELETE':
        book.delete()#DELETE request → book को delete करता है और 204 No Content देता है।
        return Response(status=status.HTTP_204_NO_CONTENT)
    elif request.method=='PUT':#PUT request → existing book का data update करता है।
        data = request.data
        serializer = BookSerializer(book,data=data,partial=True)
        if serializer.is_valid():#Update करते समय data validate किया जाता है (is_valid()), सही होने पर save करता है और updated data return करता है।
            serializer.save()
            return Response(serializer.data)
    return Response(serializer.errors,status=status.HTTP_400_BAD_REQUEST)#अगर गलत data है, तो 400 Bad Request return करता है।


@api_view(['POST'])
def register_user(request):
    username = request.data.get("username")
    password = request.data.get("password")

    if User.objects.filter(username=username).exists():
        return Response({"error": "Username already exists"}, status=status.HTTP_400_BAD_REQUEST)

    user = User.objects.create_user(username=username, password=password)
    return Response({"message": "User created successfully"}, status=status.HTTP_201_CREATED)

