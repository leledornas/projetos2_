from django.urls import path
from . import views, views_tela7

app_name = "core"

urlpatterns = [
    path("", views.intro, name="intro"),
    path("simulacao-1/", views.simulacao1, name="simulacao1"),
    path("site-oficial/", views.site_oficial, name="site_oficial"),
    path("intervalo/", views.intervalo, name="intervalo"),
    path("simulacao-2/decisao/", views.decisao, name="decisao"),
    path('tela5/', views.tela5, name='tela5'),
    path("comparativo/", views.comparativo, name="comparativo"),
    path("quem-somos/", views.quem_somos, name="quem_somos"),
    path("acionar_manutencao/", views_tela7.tela7, {"situacao": "bem"}, name="tela7_bem"),
    path("verificar_dados/", views_tela7.tela7, {"situacao": "ruim"}, name="tela7_ruim"),
    path("ignorar_alerta/", views_tela7.tela7, {"situacao": "pessimo"}, name="tela7_pessimo"),
]